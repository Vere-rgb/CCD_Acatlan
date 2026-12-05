import os
import re
import time
import json
import argparse
from datetime import datetime
from urllib.parse import urljoin

import requests
import psycopg2
from bs4 import BeautifulSoup
from dotenv import load_dotenv


class ConfiguracionETL:

    BASE_URL = "https://escolares.acatlan.unam.mx/HISTORIA/"
    URL_INICIO = urljoin(BASE_URL, "MenuGrupoSIsaturacionORDInarioAlumno.ASP")
    URL_POST = urljoin(BASE_URL, "MenuGrupoSIsaturacionORDInarioAlumno1.asp")
    URL_RESULTADO = urljoin(BASE_URL, "ProcesoGRUpoSISaturacionORDINArioAlumno.asp")

    HEADERS = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        ),
        "Referer": URL_INICIO,
        "Origin": "https://escolares.acatlan.unam.mx",
        "Content-Type": "application/x-www-form-urlencoded",
    }

    DIAS_SEMANA_MAP = {
        "LU": 1,
        "MA": 2,
        "MI": 3,
        "JU": 4,
        "VI": 5,
        "SA": 6,
    }

    def __init__(self, env_path: str | None = None):
        load_dotenv(dotenv_path=env_path)
        self.pg_host = os.getenv("POSTGRES_HOST", "localhost")
        self.pg_port = os.getenv("POSTGRES_PORT", "5432")
        self.pg_db = os.getenv("POSTGRES_DB", "ccd_acatlan")
        self.etl_user = os.getenv("ETL_DB_USER", "ccd_etl_writer")
        self.etl_password = os.getenv("ETL_DB_PASSWORD", "")
        self.selenium_remote_url = os.getenv("SELENIUM_REMOTE_URL", "")

    @property
    def postgres_dsn(self) -> str:
        return (
            f"postgresql://{self.etl_user}:{self.etl_password}"
            f"@{self.pg_host}:{self.pg_port}/{self.pg_db}"
        )


class ExtractorAcatlan:

    def __init__(self, config: ConfiguracionETL, usar_selenium: bool = False):
        self.config = config
        self.usar_selenium = usar_selenium
        self.session = requests.Session()

    @staticmethod
    def _limpiar_texto(texto: str) -> str:
        if not texto:
            return ""
        return re.sub(r"\s+", " ", texto.replace("\xa0", " ")).strip()

    def obtener_catalogo_carreras(self) -> list[dict]:
        resp = self.session.get(
            self.config.URL_INICIO, headers=self.config.HEADERS, timeout=20
        )
        resp.raise_for_status()
        resp.encoding = resp.apparent_encoding or "latin-1"

        soup = BeautifulSoup(resp.text, "html.parser")
        select = soup.find("select", {"name": "Carreras"})
        if not select:
            raise RuntimeError("No se encontró el selector 'Carreras' en el portal.")

        carreras = []
        for opt in select.find_all("option"):
            val = opt.get("value", "")
            if not val or val.startswith("9999"):
                continue
            clave, _, nombre = val.partition(",")
            carreras.append(
                {
                    "valor_post": val,
                    "clave_carrera": clave.strip(),
                    "nombre_carrera": self._limpiar_texto(nombre or opt.text),
                }
            )
        return carreras

    def descargar_html_carrera(self, valor_carrera: str) -> str:
        if self.usar_selenium:
            return self._consultar_con_selenium(valor_carrera)
        return self._consultar_con_requests(valor_carrera)

    def _consultar_con_requests(self, valor_carrera: str) -> str:
        payload = {
            "Carreras": valor_carrera,
            "control1": "UNO",
            "control2": "tres",
        }
        resp_post = self.session.post(
            self.config.URL_POST,
            data=payload,
            headers=self.config.HEADERS,
            allow_redirects=True,
            timeout=30,
        )
        resp_post.raise_for_status()
        resp_post.encoding = resp_post.apparent_encoding or "latin-1"

        if "ProcesoGRUpoSISaturacionORDINArioAlumno" not in resp_post.url:
            resp_final = self.session.get(
                self.config.URL_RESULTADO, headers=self.config.HEADERS, timeout=30
            )
            resp_final.raise_for_status()
            resp_final.encoding = resp_final.apparent_encoding or "latin-1"
            return resp_final.text

        return resp_post.text

    def _consultar_con_selenium(self, valor_carrera: str) -> str:
        from selenium import webdriver
        from selenium.webdriver.chrome.options import Options
        from selenium.webdriver.common.by import By
        from selenium.webdriver.support.ui import Select, WebDriverWait
        from selenium.webdriver.support import expected_conditions as EC

        options = Options()
        options.add_argument("--headless=new")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")

        if self.config.selenium_remote_url:
            driver = webdriver.Remote(
                command_executor=self.config.selenium_remote_url,
                options=options,
            )
        else:
            driver = webdriver.Chrome(options=options)

        try:
            driver.get(self.config.URL_INICIO)
            wait = WebDriverWait(driver, 15)

            select_elem = wait.until(
                EC.presence_of_element_located((By.NAME, "Carreras"))
            )
            Select(select_elem).select_by_value(valor_carrera)
            driver.execute_script("document.forms['frmLogin'].submit();")

            wait.until(EC.url_contains("ProcesoGRUpoSISaturacionORDINArioAlumno.asp"))
            wait.until(
                EC.presence_of_element_located((By.CSS_SELECTOR, "td.despliegues"))
            )
            return driver.page_source
        finally:
            driver.quit()


class TransformadorOferta:

    @staticmethod
    def _limpiar_texto(texto: str) -> str:
        if not texto:
            return ""
        return re.sub(r"\s+", " ", texto.replace("\xa0", " ")).strip()

    @staticmethod
    def _normalizar_html_asp(html: str) -> str:
        html = re.sub(
            r"(?i)(?<!</td>)(?<!</th>)(?=<(?:td|th|tr|/tr|/table|/tbody)\b)",
            "</td>",
            html,
        )
        html = re.sub(r"(?i)(?<!</tr>)(?=<(?:tr|/table|/tbody)\b)", "</tr>", html)
        return html

    @classmethod
    def _parsear_salones(cls, salon_raw: str) -> list[str]:
        limpio = re.sub(r",?\s*_+$", "", salon_raw).strip()
        if not limpio or limpio == "_":
            return ["POR DEFINIR"]
        partes = [s.strip() for s in re.split(r"[,/]+", limpio) if s.strip() and s.strip() != "_"]
        return [p[:30] for p in partes] if partes else ["POR DEFINIR"]

    @classmethod
    def parsear_bloques_diarios(cls, horario_raw: str, salon_raw: str) -> tuple[list[dict], bool]:
        
        texto = cls._limpiar_texto(horario_raw)
        salones = cls._parsear_salones(salon_raw)
        patron = re.compile(
            r"([A-Z]{2}(?:,[A-Z]{2})*):?\s*(\d{2}:\d{2})\s*a\s*(\d{2}:\d{2})"
        )
        coincidencias = patron.findall(texto)

        if not coincidencias:
            return [], True

        bloques_diarios = []
        idx_salon = 0

        for dias_str, h_ini, h_fin in coincidencias:
            t1 = datetime.strptime(h_ini, "%H:%M")
            t2 = datetime.strptime(h_fin, "%H:%M")
            if t2 <= t1:
                return [], True

            for dia_abrev in dias_str.split(","):
                dia_num = ConfiguracionETL.DIAS_SEMANA_MAP.get(dia_abrev.strip())
                if not dia_num:
                    continue
                salon_asignado = salones[min(idx_salon, len(salones) - 1)]
                bloques_diarios.append(
                    {
                        "dia_semana": dia_num,
                        "hora_inicio": h_ini,
                        "hora_fin": h_fin,
                        "salon": salon_asignado,
                    }
                )
            idx_salon += 1

        return bloques_diarios, len(bloques_diarios) == 0

    @classmethod
    def transformar_html(cls, html: str, carrera_info: dict) -> tuple[list[dict], int]:
        html_limpio = cls._normalizar_html_asp(html)
        soup = BeautifulSoup(html_limpio, "html.parser")

        registros = []
        anomalias = 0
        semestre_actual = None
        grupo_actual = None

        for tr in soup.find_all("tr"):
            ths = tr.find_all("th", recursive=False)
            tds = tr.find_all("td", recursive=False)

            if len(ths) == 3:
                texto_fila = " ".join(cls._limpiar_texto(th.get_text()) for th in ths)
                m_sem = re.search(r"SEMESTRE:\s*(\d+)", texto_fila, re.IGNORECASE)
                m_grp = re.search(r"GRUPO:\s*(\d+)", texto_fila, re.IGNORECASE)
                if m_sem and m_grp:
                    semestre_actual = int(m_sem.group(1))
                    grupo_actual = int(m_grp.group(1))
                continue

            if len(tds) >= 6 and grupo_actual is not None:
                clave_asignatura = cls._limpiar_texto(tds[1].get_text())
                nombre_materia = cls._limpiar_texto(tds[2].get_text())
                horario_raw = cls._limpiar_texto(tds[3].get_text())
                profesor_raw = cls._limpiar_texto(tds[4].get_text())
                salon_raw = cls._limpiar_texto(tds[5].get_text())

                if not clave_asignatura or not nombre_materia:
                    continue

                es_por_asignar = False
                if (
                    not profesor_raw
                    or "POR ASIGNAR" in profesor_raw.upper()
                    or profesor_raw == "_"
                ):
                    profesor_raw = "POR ASIGNAR"
                    es_por_asignar = True
                    anomalias += 1

                horarios_diarios, hubo_anomalia_horario = cls.parsear_bloques_diarios(
                    horario_raw, salon_raw
                )
                if hubo_anomalia_horario:
                    anomalias += 1

                registros.append(
                    {
                        "clave_carrera": carrera_info["clave_carrera"],
                        "nombre_carrera": carrera_info["nombre_carrera"],
                        "semestre_plan": semestre_actual or 1,
                        "grupo": grupo_actual,
                        "clave_asignatura": clave_asignatura[:20],
                        "nombre": nombre_materia[:150],
                        "profesor": profesor_raw[:150],
                        "es_por_asignar": es_por_asignar,
                        "horarios": horarios_diarios,
                        "horario_original": horario_raw,
                    }
                )

        return registros, anomalias


class CargadorPostgreSQL:

    def __init__(self, dsn: str):
        self.dsn = dsn
        self.conn = None

    def __enter__(self):
        self.conn = psycopg2.connect(self.dsn)
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.conn:
            self.conn.close()

    def obtener_semestre_id(self, clave_semestre: str | None = None) -> int:
        with self.conn.cursor() as cur:
            if clave_semestre:
                cur.execute(
                    "SELECT id FROM semestres WHERE clave = %s LIMIT 1;",
                    (clave_semestre,),
                )
            else:
                cur.execute(
                    "SELECT id FROM semestres WHERE es_actual = TRUE LIMIT 1;"
                )
            fila = cur.fetchone()
            if not fila:
                raise ValueError(
                    f"No se encontró el semestre {'activo' if not clave_semestre else clave_semestre} en la tabla semestres."
                )
            return fila[0]

    def _upsert_profesor(self, cur, nombre_profesor: str, es_por_asignar: bool) -> int:
        if es_por_asignar:
            cur.execute(
                "SELECT id FROM profesores WHERE es_por_asignar = TRUE LIMIT 1;"
            )
            fila = cur.fetchone()
            if fila:
                return fila[0]
            cur.execute(
                """
                INSERT INTO profesores (nombre_completo, es_por_asignar, activo)
                VALUES ('POR ASIGNAR', TRUE, TRUE)
                RETURNING id;
                """
            )
            return cur.fetchone()[0]

        cur.execute(
            "SELECT id FROM profesores WHERE nombre_completo = %s AND es_por_asignar = FALSE LIMIT 1;",
            (nombre_profesor,),
        )
        fila = cur.fetchone()
        if fila:
            return fila[0]

        cur.execute(
            """
            INSERT INTO profesores (nombre_completo, es_por_asignar, activo)
            VALUES (%s, FALSE, TRUE)
            RETURNING id;
            """,
            (nombre_profesor,),
        )
        return cur.fetchone()[0]

    def _upsert_asignatura(self, cur, clave: str, nombre: str, semestre_plan: int):
        cur.execute(
            """
            INSERT INTO asignaturas (clave, nombre, semestre_plan, creditos, es_optativa, activa)
            VALUES (%s, %s, %s, 8, FALSE, TRUE)
            ON CONFLICT (clave) DO UPDATE SET
                nombre = EXCLUDED.nombre,
                semestre_plan = EXCLUDED.semestre_plan,
                activa = TRUE;
            """,
            (clave, nombre, semestre_plan),
        )

    def _upsert_materia(
        self,
        cur,
        semestre_id: int,
        clave_asignatura: str,
        profesor_id: int,
        grupo: int,
    ) -> int:
        cur.execute(
            """
            INSERT INTO materias (semestre_id, clave_asignatura, profesor_id, grupo, activa)
            VALUES (%s, %s, %s, %s, TRUE)
            ON CONFLICT (semestre_id, clave_asignatura, grupo) DO UPDATE SET
                profesor_id = EXCLUDED.profesor_id,
                activa = TRUE
            RETURNING id;
            """,
            (semestre_id, clave_asignatura, profesor_id, grupo),
        )
        return cur.fetchone()[0]

    def _upsert_horarios(self, cur, materia_id: int, horarios: list[dict]):
        for bloque in horarios:
            cur.execute(
                """
                INSERT INTO materia_horarios (materia_id, dia_semana, hora_inicio, hora_fin, salon)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (materia_id, dia_semana, hora_inicio) DO UPDATE SET
                    hora_fin = EXCLUDED.hora_fin,
                    salon = EXCLUDED.salon;
                """,
                (
                    materia_id,
                    bloque["dia_semana"],
                    bloque["hora_inicio"],
                    bloque["hora_fin"],
                    bloque["salon"],
                ),
            )

    def cargar_lote(
        self,
        registros: list[dict],
        anomalias: int,
        clave_semestre: str | None = None,
        origen_ingesta: str = "selenium_scraper",
    ) -> int:
        semestre_id = self.obtener_semestre_id(clave_semestre)

        with self.conn:
            with self.conn.cursor() as cur:
                for item in registros:
                    profesor_id = self._upsert_profesor(
                        cur, item["profesor"], item["es_por_asignar"]
                    )
                    self._upsert_asignatura(
                        cur,
                        item["clave_asignatura"],
                        item["nombre"],
                        item["semestre_plan"],
                    )
                    materia_id = self._upsert_materia(
                        cur,
                        semestre_id,
                        item["clave_asignatura"],
                        profesor_id,
                        item["grupo"],
                    )
                    self._upsert_horarios(cur, materia_id, item["horarios"])

                estatus = "con_advertencias" if anomalias > 0 else "exitoso"
                cur.execute(
                    """
                    INSERT INTO auditoria_etl_cargas (
                        semestre_id, origen_ingesta, registros_procesados,
                        anomalias_detectadas, estatus, mensaje_resumen
                    )
                    VALUES (%s, %s, %s, %s, %s, %s);
                    """,
                    (
                        semestre_id,
                        origen_ingesta,
                        len(registros),
                        anomalias,
                        estatus,
                        f"Carga ETL completada: {len(registros)} materias procesadas en 3FN.",
                    ),
                )
        return len(registros)


class PipelineOfertaAcatlan:

    def __init__(self, config: ConfiguracionETL, usar_selenium: bool = False):
        self.config = config
        self.extractor = ExtractorAcatlan(config, usar_selenium=usar_selenium)

    def ejecutar(
        self,
        carrera_filtro: str | None = None,
        clave_semestre: str | None = None,
        pausa_segundos: float = 1.5,
        guardar_bd: bool = True,
        salida_json: str = "oferta_acatlan.json",
    ) -> list[dict]:
        carreras = self.extractor.obtener_catalogo_carreras()
        if carrera_filtro:
            carreras = [
                c
                for c in carreras
                if carrera_filtro.lower() in c["valor_post"].lower()
            ]

        todos_registros = []
        total_anomalias = 0

        for carrera in carreras:
            print(f"[*] Extrayendo: {carrera['valor_post']} ...")
            try:
                html = self.extractor.descargar_html_carrera(carrera["valor_post"])
                registros, anomalias = TransformadorOferta.transformar_html(
                    html, carrera
                )
                todos_registros.extend(registros)
                total_anomalias += anomalias
                print(
                    f"    -> {len(registros)} materias extraídas (anomalías: {anomalias})"
                )
            except Exception as exc:
                print(f"    [!] Error en {carrera['nombre_carrera']}: {exc}")

            time.sleep(pausa_segundos)

        with open(salida_json, "w", encoding="utf-8") as f:
            json.dump(todos_registros, f, ensure_ascii=False, indent=2)
        print(
            f"\n[+] Respaldo JSON guardado en '{salida_json}' ({len(todos_registros)} registros)."
        )

        if guardar_bd and todos_registros:
            with CargadorPostgreSQL(self.config.postgres_dsn) as cargador:
                insertados = cargador.cargar_lote(
                    registros=todos_registros,
                    anomalias=total_anomalias,
                    clave_semestre=clave_semestre,
                )
            print(
                f"[+] {insertados} materias cargadas en PostgreSQL (asignaturas, materias, materia_horarios) y registradas en auditoria_etl_cargas."
            )

        return todos_registros


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Pipeline ETL Orientado a Objetos - Oferta Académica FES Acatlán"
    )
    parser.add_argument(
        "--carrera",
        type=str,
        default=None,
        help="Filtro de carrera (ej. '24022' para MAC o '20121' para Arquitectura)",
    )
    parser.add_argument(
        "--semestre",
        type=str,
        default=None,
        help="Clave de semestre en tabla semestres (ej. '2027-1'). Si se omite, usa es_actual = TRUE",
    )
    parser.add_argument(
        "--selenium",
        action="store_true",
        help="Usar navegador Selenium en lugar de requests",
    )
    parser.add_argument(
        "--solo-json",
        action="store_true",
        help="Extraer y transformar sin insertar en PostgreSQL",
    )
    args = parser.parse_args()

    config = ConfiguracionETL()
    pipeline = PipelineOfertaAcatlan(config=config, usar_selenium=args.selenium)
    pipeline.ejecutar(
        carrera_filtro=args.carrera,
        clave_semestre=args.semestre,
        guardar_bd=not args.solo_json,
    )
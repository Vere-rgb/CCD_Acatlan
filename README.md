# CCD Acatlán — Infraestructura de Datos, Pipeline ETL y Observabilidad

Plataforma centralizada de datos para la optimización de horarios académicos y consulta de indicadores docentes de la **FES Acatlán (UNAM)**. Este repositorio contiene la infraestructura contenerizada en Docker, el esquema relacional normalizado en Tercera Forma Normal (3FN), el pipeline ETL orientado a objetos para la ingesta de la oferta académica y el stack de observabilidad y respaldos.

---

## 1. Arquitectura y Servicios Contenerizados

El entorno se orquesta mediante `docker-compose.yml` sobre una red puente aislada (`ccd_net`), desacoplando la persistencia transaccional del procesamiento batch y del monitoreo:

| Servicio | Contenedor | Puerto Local | Función Principal |
| :--- | :--- | :---: | :--- |
| **PostgreSQL 16** | `ccd_postgres` | `5432` | Base de datos central en 3FN con extensión `pg_stat_statements` y control de acceso por roles (RBAC). |
| **Jupyter + PySpark** | `ccd_jupyter_pyspark` | `8888` / `4040` | Entorno de análisis y ejecución batch (Spark 3.5.3 + JDBC PostgreSQL + librerías ETL). |
| **Selenium Chrome** | `ccd_selenium` | Interno (`4444`) | Navegador *headless* aislado para extracción automatizada en modo navegador real. |
| **Redis 7** | `ccd_redis` | `6379` | Caché en memoria para servir catálogos de materias y métricas docentes consolidadas. |
| **Databasus** | `ccd_databasus` | `4005` | Gestión y programación automatizada de respaldos completos y diferenciales en `./backups`. |
| **Grafana OSS** | `ccd_grafana` | `3000` | Visualización de métricas de negocio/producto y salud de base de datos. |
| **Prometheus** | `ccd_prometheus` | `9090` | Recolección y almacenamiento de series de tiempo de infraestructura. |
| **Postgres Exporter** | `ccd_pg_exporter` | Interno (`9187`) | Traducción de estadísticas internas de PostgreSQL hacia Prometheus. |

---

## 2. Estructura del Proyecto

```text
ccd-acatlan-infra/
├── .env.example                  # Plantilla de variables de entorno y credenciales
├── .gitignore                    # Exclusión de secretos (.env), volúmenes y archivos temporales
├── docker-compose.yml            # Definición completa de servicios, redes y volúmenes
├── backups/                      # Destino local de respaldos completos y diferenciales (Databasus)
├── grafana/
│   ├── dashboards/
│   │   ├── 01_negocio_producto.json
│   │   └── 02_admin_postgresql.json
│   └── provisioning/
│       ├── dashboards/
│       │   └── dashboards.yml    # Carga automática de tableros al iniciar Grafana
│       └── datasources/
│           └── datasources.yml   # Conexiones preconfiguradas a PostgreSQL y Prometheus
├── notebooks/                    # Libretas Jupyter (.ipynb) montadas en /home/jovyan/work
├── postgres/
│   └── init/
│       ├── 01_schema.sql         # DDL de las 14 tablas en 3FN, índices, triggers y restricciones
│       └── 02_rbac_and_seed.sh   # Creación de roles RBAC, comodín 'POR ASIGNAR' y semestres históricos
├── prometheus/
│   └── prometheus.yml            # Configuración de scraping cada 15s
├── pyspark/
│   └── Dockerfile                # Imagen personalizada Jupyter/Spark + JDBC + BeautifulSoup/Selenium
└── scripts/
    └── etl_oferta_acatlan.py     # Pipeline ETL orientado a objetos para oferta académica
```

---

## 3. Modelo de Datos Central (PostgreSQL 3FN)

El esquema relacional (`postgres/init/01_schema.sql`) está dividido en 6 dominios funcionales con 14 tablas y auditoría automática (`created_at` y `updated_at` mediante triggers):

1. **Usuarios y Seguridad RBAC:** `usuarios`, `profesores` (incluye un único registro comodín `es_por_asignar = TRUE` protegido por trigger para impedir evaluaciones sobre docentes sin asignar).
2. **Catálogo Maestro y Seriación:** `semestres` (precargado históricamente desde `2020-1` hasta `2027-1`), `asignaturas` (`PK: clave`) y `seriacion_materias` (antecedentes obligatorios e indicativos).
3. **Oferta Semestral y Horarios Asimétricos:** `materias` (unicidad compuesta por `semestre_id, clave_asignatura, grupo`) y `materia_horarios` (desglose por `dia_semana` del 1 al 6, `hora_inicio`, `hora_fin` y `salon` para soportar bloques con horarios distintos por día y validación directa de traslapes).
4. **Trayectoria y Planes de Respaldo:** `historial_academico`, `horarios_favoritos` y `horario_favorito_materias`.
5. **Evaluación Docente y Reportes:** `evaluaciones_docentes` (desvinculación de identidad mediante `hash_alumno_materia` SHA-256 con *salt* y soporte para los 5 indicadores docentes), `metricas_docentes_consolidadas` y `reportes_metricas_docentes` (quejas/revisiones levantadas por profesores sobre una métrica específica).
6. **Auditoría ETL:** `auditoria_etl_cargas`.

### Control de Acceso Basado en Roles (`02_rbac_and_seed.sh`)
* **`ccd_etl_writer`:** Permisos acotados de lectura/escritura sobre tablas de catálogo y auditoría para los procesos batch.
* **`ccd_web_reader`:** Lectura sobre catálogos y vistas del sistema (`pg_read_all_stats`), con escritura restringida únicamente a tablas transaccionales de usuario.

---

## 4. Pipeline ETL Orientado a Objetos (`scripts/etl_oferta_acatlan.py`)

El script extrae la oferta pública de las **24 licenciaturas de la FES Acatlán** (17 escolarizadas y 7 del sistema SUA), sanea las etiquetas HTML huérfanas del servidor Classic ASP, descompone horarios compuestos en bloques diarios individuales y ejecuta operaciones *upsert* en PostgreSQL:

* `ConfiguracionETL`: Carga parámetros de red y credenciales desde `.env`.
* `ExtractorAcatlan`: Obtiene dinámicamente el catálogo de carreras y descarga el HTML vía `requests.Session` o `Selenium`.
* `TransformadorOferta`: Normaliza codificación `latin-1`, salones, docentes `"POR ASIGNAR"` y rangos horarios diarios.
* `CargadorPostgreSQL`: Persiste registros de forma transaccional en `profesores`, `asignaturas`, `materias`, `materia_horarios` y `auditoria_etl_cargas`.
* `PipelineOfertaAcatlan`: Orquesta el flujo completo con pausas éticas entre peticiones y respaldo local en JSON.

---

## 5. Observabilidad y Métricas en Grafana (Flujo SQL a JSON)

Para garantizar la reproducibilidad y el versionamiento de los tableros de monitoreo dentro del repositorio, el diseño de las métricas siguió un flujo en dos etapas:

1. **Desarrollo y validación directa en SQL:** Primero se diseñaron y probaron las **10 consultas SQL** directamente contra PostgreSQL (5 consultas de negocio/producto sobre las tablas del modelo ER y 5 consultas de administración sobre las vistas internas del motor: `pg_stat_activity`, `pg_stat_database`, `pg_stat_user_tables` y `pg_stat_statements`).
2. **Exportación y aprovisionamiento en JSON:** Una vez verificados los tiempos de ejecución y formatos de serie de tiempo, cada panel fue estructurado y exportado a archivos JSON (`grafana/dashboards/01_negocio_producto.json` y `02_admin_postgresql.json`) vinculados al identificador fijo `uid: postgres_ccd`. De este modo, al clonar el repositorio y levantar Docker, Grafana carga automáticamente ambos dashboards con sus consultas SQL listas para visualizarse o editarse.

---

## 6. Guía Rápida de Instalación y Ejecución

### Paso 1: Configurar variables de entorno
```bash
cp .env.example .env
# Edita .env y asigna contraseñas seguras antes de continuar
```

### Paso 2: Dar permisos al script semilla y levantar el entorno
```bash
chmod +x postgres/init/02_rbac_and_seed.sh
docker compose up -d --build
```

### Paso 3: Ejecutar la ingesta ETL
* **Carga de una carrera específica (ej. MAC `24022`):**
  ```bash
  docker exec -it ccd_jupyter_pyspark python /home/jovyan/scripts/etl_oferta_acatlan.py --carrera "24022" --semestre "2027-1"
  ```
* **Carga completa de las 24 carreras:**
  ```bash
  docker exec -it ccd_jupyter_pyspark python /home/jovyan/scripts/etl_oferta_acatlan.py --semestre "2027-1"
  ```

### Paso 4: Accesos a las interfaces web
* **JupyterLab (Notebooks y PySpark):** `http://localhost:8888` (ingresar con `JUPYTER_TOKEN` definido en `.env`).
* **Grafana (Dashboards SQL precargados):** `http://localhost:3000` (ir a *Dashboards → CCD Acatlán*).
* **Databasus (Respaldos):** `http://localhost:4005` (conectar al host `postgres:5432` y programar respaldo completo semanal + diferencial diario).

---

## 7. Comandos Útiles de Operación

* **Detener servicios conservando volúmenes:** `docker compose down`
* **Reiniciar un servicio específico:** `docker compose restart grafana`
* **Reconstruir desde cero eliminando volúmenes (reinicializa SQL):** `docker compose down -v && docker compose up -d --build`

## 8. Interfaz de Usuario (Frontend)

El proyecto incorpora una aplicación web desarrollada con **Next.js**, **React** y **TypeScript**, encargada de proporcionar la interfaz de interacción para los usuarios del sistema CCD-Acatlán.

El frontend se encuentra organizado de manera independiente dentro del directorio `ccd-acatlan/`, permitiendo desacoplar la presentación visual de la infraestructura de datos y los procesos de backend.

### Tecnologías utilizadas

- **Next.js:** Framework de React para la construcción de la aplicación web.
- **React:** Desarrollo de interfaces mediante componentes reutilizables.
- **TypeScript:** Tipado estático para mejorar la organización y mantenibilidad del código.
- **CSS / Tailwind CSS:** Implementación de estilos y diseño responsivo.

### Organización del frontend

La aplicación mantiene una estructura modular que separa las páginas, componentes reutilizables, servicios de comunicación, hooks personalizados e interfaces de TypeScript.

### Responsabilidades principales

- Presentación de los módulos y funcionalidades del sistema.
- Navegación entre las diferentes secciones de la aplicación.
- Construcción de interfaces y componentes reutilizables.
- Visualización de información académica y docente.
- Preparación de la capa de presentación para su comunicación con los servicios del backend.

### Ejecución del frontend

Desde el directorio principal del repositorio:

```bash
cd ccd-acatlan
npm install
npm run dev
```

La aplicación estará disponible en:

`http://localhost:3000`

**Nota:** La ejecución anterior corresponde al modo de desarrollo de Next.js.

#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    -- 1. Creación de roles RBAC (Seguridad en Capas)
    CREATE ROLE ${ETL_DB_USER} WITH LOGIN PASSWORD '${ETL_DB_PASSWORD}';
    CREATE ROLE ${WEB_DB_USER} WITH LOGIN PASSWORD '${WEB_DB_PASSWORD}';

    GRANT CONNECT ON DATABASE ${POSTGRES_DB} TO ${ETL_DB_USER}, ${WEB_DB_USER};
    GRANT USAGE ON SCHEMA public TO ${ETL_DB_USER}, ${WEB_DB_USER};
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${ETL_DB_USER}, ${WEB_DB_USER};

    -- Permisos para el Pipeline ETL (PySpark / Selenium)
    GRANT SELECT, INSERT, UPDATE ON
        profesores, asignaturas, seriacion_materias,
        materias, materia_horarios,
        metricas_docentes_consolidadas, auditoria_etl_cargas
    TO ${ETL_DB_USER};
    GRANT SELECT, UPDATE (es_anomalia) ON evaluaciones_docentes TO ${ETL_DB_USER};
    GRANT SELECT ON semestres TO ${ETL_DB_USER};

    -- Permisos para el Servicio Web y Grafana (Lectura de catálogos + escritura acotada + monitoreo)
    GRANT SELECT ON ALL TABLES IN SCHEMA public TO ${WEB_DB_USER};
    GRANT pg_read_all_stats TO ${WEB_DB_USER};
    GRANT INSERT, UPDATE, DELETE ON
        usuarios, historial_academico, horarios_favoritos, horario_favorito_materias
    TO ${WEB_DB_USER};
    GRANT INSERT ON evaluaciones_docentes, reportes_metricas_docentes TO ${WEB_DB_USER};

    -- 2. Registro comodín único para docentes sin asignar
    INSERT INTO profesores (nombre_completo, es_por_asignar, activo)
    VALUES ('POR ASIGNAR', TRUE, TRUE)
    ON CONFLICT DO NOTHING;

    -- 3. Precarga histórica de semestres UNAM (2020-1 a 2027-1)
    INSERT INTO semestres (clave, fecha_inicio, fecha_fin, es_actual) VALUES
        ('2020-1', '2019-08-05', '2019-11-29', FALSE),
        ('2020-2', '2020-01-27', '2020-05-22', FALSE),
        ('2021-1', '2020-09-21', '2021-01-29', FALSE),
        ('2021-2', '2021-02-15', '2021-06-11', FALSE),
        ('2022-1', '2021-08-09', '2021-12-03', FALSE),
        ('2022-2', '2022-01-31', '2022-05-27', FALSE),
        ('2023-1', '2022-08-08', '2022-12-02', FALSE),
        ('2023-2', '2023-01-30', '2023-05-26', FALSE),
        ('2024-1', '2023-08-07', '2023-12-01', FALSE),
        ('2024-2', '2024-01-29', '2024-05-24', FALSE),
        ('2025-1', '2024-08-05', '2024-11-29', FALSE),
        ('2025-2', '2025-01-27', '2025-05-23', FALSE),
        ('2026-1', '2025-08-11', '2025-12-05', FALSE),
        ('2026-2', '2026-02-02', '2026-05-29', FALSE),
        ('2027-1', '2026-08-10', '2026-12-04', TRUE)
    ON CONFLICT (clave) DO NOTHING;
EOSQL
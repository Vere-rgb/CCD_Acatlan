

CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    correo_institucional VARCHAR(120) UNIQUE NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'estudiante'
        CHECK (rol IN ('estudiante', 'profesor', 'admin')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE profesores (
    id SERIAL PRIMARY KEY,
    usuario_id INT UNIQUE REFERENCES usuarios(id) ON DELETE SET NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    es_por_asignar BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_unico_profesor_por_asignar
    ON profesores (es_por_asignar)
    WHERE es_por_asignar = TRUE;



CREATE TABLE semestres (
    id SERIAL PRIMARY KEY,
    clave VARCHAR(15) UNIQUE NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    es_actual BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CHECK (fecha_fin > fecha_inicio)
);

CREATE UNIQUE INDEX uq_unico_semestre_actual
    ON semestres (es_actual)
    WHERE es_actual = TRUE;

CREATE TABLE asignaturas (
    clave VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    semestre_plan INT NOT NULL CHECK (semestre_plan BETWEEN 1 AND 12),
    creditos INT NOT NULL CHECK (creditos >= 0),
    es_optativa BOOLEAN NOT NULL DEFAULT FALSE,
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE seriacion_materias (
    id SERIAL PRIMARY KEY,
    clave_materia_objetivo VARCHAR(20) NOT NULL REFERENCES asignaturas(clave) ON DELETE CASCADE,
    clave_materia_requisito VARCHAR(20) NOT NULL REFERENCES asignaturas(clave) ON DELETE RESTRICT,
    tipo_seriacion VARCHAR(20) NOT NULL DEFAULT 'obligatoria'
        CHECK (tipo_seriacion IN ('obligatoria', 'indicativa')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_seriacion_par UNIQUE (clave_materia_objetivo, clave_materia_requisito),
    CHECK (clave_materia_objetivo <> clave_materia_requisito)
);



CREATE TABLE materias (
    id SERIAL PRIMARY KEY,
    semestre_id INT NOT NULL REFERENCES semestres(id) ON DELETE RESTRICT,
    clave_asignatura VARCHAR(20) NOT NULL REFERENCES asignaturas(clave) ON DELETE RESTRICT,
    profesor_id INT NOT NULL REFERENCES profesores(id) ON DELETE RESTRICT,
    grupo INT NOT NULL,
    cupo_referencia INT NULL CHECK (cupo_referencia >= 0),
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_materias_semestre_clave_grupo UNIQUE (semestre_id, clave_asignatura, grupo)
);

CREATE INDEX idx_materias_clave_semestre ON materias (clave_asignatura, semestre_id);
CREATE INDEX idx_materias_profesor_clave ON materias (profesor_id, clave_asignatura);
CREATE INDEX idx_materias_activas ON materias (semestre_id, clave_asignatura) WHERE activa = TRUE;

CREATE TABLE materia_horarios (
    id SERIAL PRIMARY KEY,
    materia_id INT NOT NULL REFERENCES materias(id) ON DELETE CASCADE,
    dia_semana INT NOT NULL CHECK (dia_semana BETWEEN 1 AND 6),
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    salon VARCHAR(30) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_materia_horario_bloque UNIQUE (materia_id, dia_semana, hora_inicio),
    CHECK (hora_fin > hora_inicio)
);

CREATE INDEX idx_horarios_dia_rango ON materia_horarios (dia_semana, hora_inicio, hora_fin);


CREATE TABLE historial_academico (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    clave_asignatura VARCHAR(20) NOT NULL REFERENCES asignaturas(clave) ON DELETE RESTRICT,
    semestre_id INT NOT NULL REFERENCES semestres(id) ON DELETE RESTRICT,
    estatus VARCHAR(20) NOT NULL CHECK (estatus IN ('aprobada', 'reprobada', 'cursando')),
    es_recursamiento BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_historial_usuario_clave_semestre UNIQUE (usuario_id, clave_asignatura, semestre_id)
);

CREATE INDEX idx_historial_usuario_estatus ON historial_academico (usuario_id, estatus);

CREATE TABLE horarios_favoritos (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    semestre_id INT NOT NULL REFERENCES semestres(id) ON DELETE CASCADE,
    nombre_plan VARCHAR(80) NOT NULL,
    prioridad INT NOT NULL DEFAULT 1 CHECK (prioridad >= 1),
    puntaje_heuristico DECIMAL(6,2) NULL,
    filtros_aplicados JSONB NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE horario_favorito_materias (
    id SERIAL PRIMARY KEY,
    horario_favorito_id INT NOT NULL REFERENCES horarios_favoritos(id) ON DELETE CASCADE,
    materia_id INT NOT NULL REFERENCES materias(id) ON DELETE RESTRICT,
    es_prioritaria BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_favorito_materia UNIQUE (horario_favorito_id, materia_id)
);



CREATE TABLE evaluaciones_docentes (
    id SERIAL PRIMARY KEY,
    profesor_id INT NOT NULL REFERENCES profesores(id) ON DELETE RESTRICT,
    materia_id INT NOT NULL REFERENCES materias(id) ON DELETE RESTRICT,
    semestre_id INT NOT NULL REFERENCES semestres(id) ON DELETE RESTRICT,
    hash_alumno_materia VARCHAR(64) UNIQUE NOT NULL,
    actividades_interes DECIMAL(3,2) NOT NULL CHECK (actividades_interes BETWEEN 0 AND 5),
    cobertura_temario DECIMAL(5,2) NOT NULL CHECK (cobertura_temario BETWEEN 0 AND 100),
    carga_trabajo_tareas INT NOT NULL CHECK (carga_trabajo_tareas >= 0),
    trato_cordial_empatia BOOLEAN NOT NULL,
    dominio_temas BOOLEAN NOT NULL,
    es_anomalia BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_eval_profesor_materia ON evaluaciones_docentes (profesor_id, materia_id);

CREATE OR REPLACE FUNCTION fn_bloquear_docente_por_asignar()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM profesores WHERE id = NEW.profesor_id AND es_por_asignar = TRUE) THEN
        RAISE EXCEPTION 'Operación denegada: no se permiten evaluaciones ni métricas sobre el registro comodín POR ASIGNAR.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_eval_bloquear_por_asignar
    BEFORE INSERT OR UPDATE ON evaluaciones_docentes
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_docente_por_asignar();

CREATE TABLE metricas_docentes_consolidadas (
    id SERIAL PRIMARY KEY,
    profesor_id INT NOT NULL REFERENCES profesores(id) ON DELETE CASCADE,
    clave_asignatura VARCHAR(20) NOT NULL REFERENCES asignaturas(clave) ON DELETE CASCADE,
    total_evaluaciones INT NOT NULL DEFAULT 0,
    tiene_historial_suficiente BOOLEAN NOT NULL DEFAULT FALSE,
    prom_actividades_interes DECIMAL(4,2) NULL,
    prom_cobertura_temario DECIMAL(5,2) NULL,
    prom_carga_tareas DECIMAL(4,2) NULL,
    pct_trato_cordial DECIMAL(5,2) NULL,
    pct_dominio_temas DECIMAL(5,2) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_metrica_profesor_asignatura UNIQUE (profesor_id, clave_asignatura)
);

CREATE TRIGGER trg_metricas_bloquear_por_asignar
    BEFORE INSERT OR UPDATE ON metricas_docentes_consolidadas
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_docente_por_asignar();

CREATE TABLE reportes_metricas_docentes (
    id SERIAL PRIMARY KEY,
    profesor_id INT NOT NULL REFERENCES profesores(id) ON DELETE CASCADE,
    materia_id INT NOT NULL REFERENCES materias(id) ON DELETE CASCADE,
    semestre_id INT NOT NULL REFERENCES semestres(id) ON DELETE RESTRICT,
    tipo_reporte VARCHAR(30) NOT NULL
        CHECK (tipo_reporte IN ('reporte_autoevaluacion', 'revision_anomalia', 'actualizacion_temario')),
    metrica_de_reporte VARCHAR(40) NOT NULL
        CHECK (metrica_de_reporte IN (
            'actividades_interes', 'cobertura_temario', 'carga_trabajo_tareas',
            'trato_cordial_empatia', 'dominio_temas', 'general'
        )),
    motivo_o_detalle TEXT NOT NULL,
    evidencia_url VARCHAR(255) NULL,
    estatus VARCHAR(20) NOT NULL DEFAULT 'pendiente'
        CHECK (estatus IN ('pendiente', 'en_revision', 'aprobado', 'rechazado')),
    revisado_por_admin_id INT NULL REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reporte_docente_semestre ON reportes_metricas_docentes (profesor_id, semestre_id);



CREATE TABLE auditoria_etl_cargas (
    id SERIAL PRIMARY KEY,
    semestre_id INT NOT NULL REFERENCES semestres(id) ON DELETE RESTRICT,
    origen_ingesta VARCHAR(30) NOT NULL
        CHECK (origen_ingesta IN ('pyspark_oficial', 'selenium_scraper')),
    registros_procesados INT NOT NULL DEFAULT 0,
    anomalias_detectadas INT NOT NULL DEFAULT 0,
    estatus VARCHAR(20) NOT NULL
        CHECK (estatus IN ('exitoso', 'con_advertencias', 'fallido')),
    mensaje_resumen TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);


DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOR tbl IN
        SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();',
            tbl, tbl
        );
    END LOOP;
END $$;
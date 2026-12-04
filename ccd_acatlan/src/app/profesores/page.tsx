
"use client";

import { useMemo, useState } from "react";
import {
  GraduationCap,
  Users,
  BookOpen,
  Search,
  Info,

} from "lucide-react";



import "./profesores.css";
import ProfessorFilters from "../componentes/profesores/profesoresfiltros";
import { Professor, ProfessorSort } from "../componentes/profesores/profesortype";
import ProfessorCard from "../componentes/profesores/professCard";
import Sidebar from "../componentes/sidebar/sidebar";

// Datos ficticios para visualizar el diseño.
// Sustituir por la respuesta del backend.
const DEMO_PROFESSORS: Professor[] = [
  {
    id: 1,
    nombre_completo: "Josue Castañeda Landa",
    activo: true,
    asignaturas: ["POO", "Administración de Bases de Datos"],
    metricas: {
      total_evaluaciones: 48,
      tiene_historial_suficiente: true,
      prom_actividades_interes: 4.3,
      prom_cobertura_temario: 4.5,
      prom_carga_tareas: 3.2,
      pct_trato_cordial: 92,
      pct_dominio_temas: 95,
    },
  },
  {
    id: 2,
    nombre_completo: "Haro Virginia Sanchez",
    activo: true,
    asignaturas: ["Optimización", "Algebra superior"],
    metricas: {
      total_evaluaciones: 35,
      tiene_historial_suficiente: true,
      prom_actividades_interes: 4.1,
      prom_cobertura_temario: 4.2,
      prom_carga_tareas: 3.8,
      pct_trato_cordial: 87,
      pct_dominio_temas: 91,
    },
  },
  {
    id: 3,
    nombre_completo: "Armando Amador Molina ",
    activo: true,
    asignaturas: ["IMAC"],
    metricas: {
      total_evaluaciones: 7,
      tiene_historial_suficiente: false,
      prom_actividades_interes: 4.4,
      prom_cobertura_temario: 4.0,
      prom_carga_tareas: 3.5,
      pct_trato_cordial: 90,
      pct_dominio_temas: 89,
    },
  },
];

export default function ProfesoresPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [sort, setSort] = useState<ProfessorSort>("evaluaciones");

  const professors = DEMO_PROFESSORS;

  const subjects = useMemo(() => {
    return Array.from(
      new Set(professors.flatMap((professor) => professor.asignaturas))
    ).sort();
  }, [professors]);

  const filteredProfessors = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = professors.filter((professor) => {
      const matchesName = professor.nombre_completo
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesSubject =
        !subject || professor.asignaturas.includes(subject);

      return matchesName && matchesSubject;
    });

    const sortValues: Record<ProfessorSort, (p: Professor) => number> = {
      evaluaciones: (p) => p.metricas.total_evaluaciones,
      actividades: (p) => p.metricas.prom_actividades_interes ?? -1,
      cobertura: (p) => p.metricas.prom_cobertura_temario ?? -1,
      trato: (p) => p.metricas.pct_trato_cordial ?? -1,
      dominio: (p) => p.metricas.pct_dominio_temas ?? -1,
    };

    return [...filtered].sort(
      (a, b) => sortValues[sort](b) - sortValues[sort](a)
    );
  }, [professors, search, subject, sort]);

  const totalEvaluations = professors.reduce(
    (total, professor) =>
      total + professor.metricas.total_evaluaciones,
    0
  );

  const professorsWithEnoughData = professors.filter(
    (professor) => professor.metricas.tiene_historial_suficiente
  ).length;

  return (
    <div className="professors-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="professors-main">
        <header className="professors-header">
          <div>
            <span className="professors-breadcrumb">
              CCD Acatlán / Comunidad académica
            </span>

            <h1>Profesores</h1>

            <p>
              Consulta información y métricas docentes para tomar
              decisiones académicas con mayor información.
            </p>
          </div>

          <button
            className="professors-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir menú"
          >
            <span />
            <span />
            <span />
          </button>
        </header>

        <section className="professors-intro">
          <div className="professors-intro-icon">
            <GraduationCap size={30} />
          </div>

          <div>
            <span>ESTADÍSTICAS DOCENTES</span>
            <h2>Conoce el desempeño de tus profesores</h2>
            <p>
              Explora las métricas obtenidas a partir de las
              evaluaciones estudiantiles.
            </p>
          </div>
        </section>

        <section className="professors-summary">
          <div className="professor-summary-card">
            <div className="summary-icon purple">
              <Users size={21} />
            </div>

            <div>
              <span>Profesores registrados</span>
              <strong>{professors.length}</strong>
            </div>
          </div>

          <div className="professor-summary-card">
            <div className="summary-icon blue">
              <BookOpen size={21} />
            </div>

            <div>
              <span>Evaluaciones registradas</span>
              <strong>{totalEvaluations}</strong>
            </div>
          </div>

          <div className="professor-summary-card">
            <div className="summary-icon green">
              <GraduationCap size={21} />
            </div>

            <div>
              <span>Historial suficiente</span>
              <strong>{professorsWithEnoughData}</strong>
            </div>
          </div>
        </section>

        <section className="professors-catalog">
          <div className="catalog-heading">
            <div>
              <h2>Directorio docente</h2>
              <p>
                Encuentra y compara profesores según sus métricas.
              </p>
            </div>

            <span className="catalog-count">
              {filteredProfessors.length} resultados
            </span>
          </div>

          <ProfessorFilters
            search={search}
            subject={subject}
            sort={sort}
            subjects={subjects}
            onSearchChange={setSearch}
            onSubjectChange={setSubject}
            onSortChange={setSort}
          />

          <div className="professors-demo-notice">
            <Info size={17} />
            <span>
              Vista de demostración: los datos mostrados son ficticios
              y todavía no están conectados al backend.
            </span>
          </div>

          {filteredProfessors.length > 0 ? (
            <div className="professors-grid">
              {filteredProfessors.map((professor) => (
                <ProfessorCard
                  key={professor.id}
                  professor={professor}
                />
              ))}
            </div>
          ) : (
            <div className="professors-empty">
              <Search size={35} />
              <h3>No encontramos profesores</h3>
              <p>
                Prueba con otro nombre o selecciona una asignatura
                diferente.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setSubject("");
                }}
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}


"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Star,
  ClipboardList,
  UserRound,
} from "lucide-react";

import Sidebar from "../../componentes/sidebar/sidebar";
import "./detalle.css";

export default function ProfessorDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const professorId = params.id;

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="professor-detail-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="professor-detail-main">
        <header className="professor-detail-header">
          <button
            className="professor-back-button"
            onClick={() => router.push("/profesores")}
          >
            <ArrowLeft size={18} />
            Volver al catálogo
          </button>

          <span className="professor-detail-breadcrumb">
            CCD Acatlán / Profesores / Perfil
          </span>
        </header>

        <section className="professor-profile-card">
          <div className="professor-avatar">
            <UserRound size={38} />
          </div>

          <div className="professor-profile-info">
            <span className="professor-profile-label">
              PERFIL DOCENTE
            </span>

            <h1>Profesor #{professorId}</h1>

            <p>
              Información y métricas de evaluación del profesor.
            </p>
          </div>

          <div className="professor-profile-actions">
            <button
                className="professor-evaluate-button"
                onClick={() =>
                    router.push(`/profesores/evaluar?profesorId=${professorId}`)
                }
                >
                <Star size={17} />
                Evaluar profesor
                </button>
          </div>
        </section>

        <section className="professor-detail-section">
          <div className="professor-section-heading">
            <div>
              <span className="professor-section-overline">
                DESEMPEÑO ACADÉMICO
              </span>

              <h2>Métricas de evaluación</h2>

              <p>
                Resultados consolidados de las evaluaciones docentes.
              </p>
            </div>
          </div>

          <div className="professor-metrics-grid">
            <article className="professor-detail-metric">
              <div className="professor-detail-metric-icon">
                <BookOpen size={21} />
              </div>
              <span>Actividades de interés</span>
              <strong>Sin datos</strong>
            </article>

            <article className="professor-detail-metric">
              <div className="professor-detail-metric-icon">
                <GraduationCap size={21} />
              </div>
              <span>Cobertura del temario</span>
              <strong>Sin datos</strong>
            </article>

            <article className="professor-detail-metric">
              <div className="professor-detail-metric-icon">
                <ClipboardList size={21} />
              </div>
              <span>Carga de trabajo y tareas</span>
              <strong>Sin datos</strong>
            </article>

            <article className="professor-detail-metric">
              <div className="professor-detail-metric-icon">
                <UserRound size={21} />
              </div>
              <span>Trato cordial y empatía</span>
              <strong>Sin datos</strong>
            </article>

            <article className="professor-detail-metric">
              <div className="professor-detail-metric-icon">
                <Star size={21} />
              </div>
              <span>Dominio de los temas</span>
              <strong>Sin datos</strong>
            </article>
          </div>

          <div className="professor-no-data">
            <Star size={25} />

            <h3>Información pendiente de consultar</h3>

            <p>
              Las métricas se mostrarán cuando se conecte este perfil
              con los datos consolidados de evaluaciones docentes.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

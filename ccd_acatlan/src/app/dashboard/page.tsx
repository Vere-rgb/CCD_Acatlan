
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Menu,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Clock3,
  CalendarDays,
  Bookmark,
  ArrowUpRight,
  Network,
  ChevronRight,
  BookMarked,
  Sparkles,
} from "lucide-react";


import "./dashboard.css";
import Sidebar from "../componentes/sidebar/sidebar";

const academicSummary = [
  {
    title: "Materias aprobadas",
    value: "--",
    description: "Asignaturas acreditadas",
    icon: CheckCircle2,
    color: "success",
  },
  {
    title: "Materias pendientes",
    value: "--",
    description: "Asignaturas por acreditar",
    icon: Clock3,
    color: "warning",
  },
  {
    title: "Semestre actual",
    value: "7.º",
    description: "Periodo académico",
    icon: GraduationCap,
    color: "primary",
  },
];

// Datos ilustrativos para diseñar la trayectoria.
// Posteriormente se obtendrán del historial académico.
const semesters = [
  { number: 1, status: "completed" },
  { number: 2, status: "completed" },
  { number: 3, status: "completed" },
  { number: 4, status: "completed" },
  { number: 5, status: "pending" },
  { number: 6, status: "pending" },
  { number: 7, status: "current" },
  { number: 8, status: "future" },
] as const;

const semesterLabels = {
  completed: "Sin adeudos",
  pending: "Con materias pendientes",
  current: "Semestre actual",
  future: "Por cursar",
};

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dashboard-main">
        {/* Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={22} />
            </button>

            <div className="header-breadcrumb">
              <span>CCD Acatlán</span>
              <ChevronRight size={14} />
              <strong>Panel principal</strong>
            </div>
          </div>

          <div className="header-account">
            <div className="account-avatar">
              <GraduationCap size={20} />
            </div>

            <div className="account-info">
              <strong>Estudiante</strong>
              <span>Comunidad universitaria</span>
            </div>
          </div>
        </header>

        <div className="dashboard-container">

          {/* Bienvenida */}
          <section className="welcome-section">
            <div className="welcome-content">
              <span className="welcome-label">
                <Sparkles size={14} />
                TU ESPACIO ACADÉMICO
              </span>

              <h1>
                Tu trayectoria,
                <br />
                <span>organizada.</span>
              </h1>

              <p>
                Consulta tu situación académica, revisa tus
                asignaturas y planifica los siguientes pasos
                de tu carrera universitaria.
              </p>

              <Link
                href="/dashboard/horarios"
                className="welcome-button"
              >
                <CalendarDays size={17} />
                Generar horario
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="welcome-decoration">
              <div className="welcome-orbit orbit-one" />
              <div className="welcome-orbit orbit-two" />

              <div className="welcome-illustration">
                <BookOpen size={48} strokeWidth={1.3} />
                <span>CCD</span>
                <small>ACATLÁN</small>
              </div>
            </div>
          </section>

          {/* Resumen académico */}
          <section className="academic-summary">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">
                  TU INFORMACIÓN
                </span>
                <h2>Resumen académico</h2>
                <p>
                  Conoce el estado actual de tu trayectoria.
                </p>
              </div>

              <Link
                href="/dashboard/historial"
                className="heading-link"
              >
                Ver historial
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="summary-grid">
              {academicSummary.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    className="summary-card"
                    key={item.title}
                  >
                    <div className="summary-card-top">
                      <div className={`summary-icon ${item.color}`}>
                        <Icon size={21} />
                      </div>

                      <span className="summary-card-label">
                        {item.title}
                      </span>
                    </div>

                    <strong className="summary-value">
                      {item.value}
                    </strong>

                    <span className="summary-description">
                      {item.description}
                    </span>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Trayectoria por semestres */}
          <section className="semester-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">
                  SEGUIMIENTO
                </span>
                <h2>Mi trayectoria académica</h2>
                <p>
                  Visualiza tu situación en cada semestre.
                </p>
              </div>

              <div className="current-semester-tag">
                <span />
                Semestre 7
              </div>
            </div>

            <div className="semester-card">
              <div className="semester-track">
                {semesters.map((semester) => (
                  <div
                    key={semester.number}
                    className={`semester-item ${semester.status}`}
                  >
                    <div
                      className="semester-indicator"
                      title={
                        semesterLabels[semester.status]
                      }
                    />

                    <span className="semester-number">
                      {semester.number}°
                    </span>

                    {semester.status === "current" && (
                      <small>Actual</small>
                    )}
                  </div>
                ))}
              </div>

              <div className="semester-legend">
                <span>
                  <i className="legend-dot completed-dot" />
                  Sin adeudos
                </span>

                <span>
                  <i className="legend-dot pending-dot" />
                  Con materias pendientes
                </span>

                <span>
                  <i className="legend-dot current-dot" />
                  Semestre actual
                </span>

                <span>
                  <i className="legend-dot future-dot" />
                  Por cursar
                </span>
              </div>
            </div>
          </section>

          {/* Secciones inferiores */}
          <section className="dashboard-lower-grid">

            {/* Materias pendientes */}
            <article className="content-panel pending-panel">
              <div className="panel-heading">
                <div className="panel-title-group">
                  <div className="panel-icon warning-icon">
                    <BookMarked size={20} />
                  </div>

                  <div>
                    <h3>Materias pendientes</h3>
                    <p>Asignaturas que debes acreditar.</p>
                  </div>
                </div>

                <Link
                  href="/dashboard/historial"
                  className="panel-arrow"
                  aria-label="Consultar historial"
                >
                  <ArrowUpRight size={18} />
                </Link>
              </div>

              <div className="panel-empty">
                <div className="panel-empty-icon">
                  <BookOpen size={25} />
                </div>

                <strong>
                  Consulta tus asignaturas pendientes
                </strong>

                <p>
                  Aquí se mostrarán las materias que aún
                  necesitas acreditar según tu historial.
                </p>

                <Link href="/dashboard/historial">
                  Consultar historial
                  <ChevronRight size={15} />
                </Link>
              </div>
            </article>

            {/* Seriación */}
            <article className="content-panel planning-panel">
              <div className="panel-heading">
                <div className="panel-title-group">
                  <div className="panel-icon primary-icon">
                    <Network size={20} />
                  </div>

                  <div>
                    <h3>Planifica tus materias</h3>
                    <p>Organiza tus próximos semestres.</p>
                  </div>
                </div>
              </div>

              <p className="planning-description">
                Revisa los requisitos académicos de tus
                asignaturas y conoce qué materias necesitas
                acreditar antes de cursar otras.
              </p>

              <Link
                href="/dashboard/seriacion"
                className="planning-link"
              >
                Consultar seriación
                <ArrowUpRight size={16} />
              </Link>
            </article>
          </section>

          {/* Horarios favoritos */}
          <section className="favorites-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">
                  ORGANIZACIÓN
                </span>
                <h2>Mis horarios favoritos</h2>
                <p>
                  Accede a las propuestas que has guardado.
                </p>
              </div>

              <Link
                href="/dashboard/favoritos"
                className="heading-link"
              >
                Ver todos
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="favorites-empty">
              <div className="favorites-empty-icon">
                <Bookmark size={25} />
              </div>

              <div className="favorites-empty-content">
                <strong>
                  Tus horarios guardados aparecerán aquí
                </strong>

                <p>
                  Genera diferentes combinaciones y guarda
                  tus favoritas para consultarlas después.
                </p>
              </div>

              <Link href="/dashboard/horarios">
                Crear horario
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

          <footer className="dashboard-footer">
            <strong>CCD Acatlán</strong>
            <span>
              Herramientas académicas para la comunidad universitaria.
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

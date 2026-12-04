
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Clock3,
  BookOpen,
  Users,
  ArrowRight,
  Eye,
  Sparkles,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Sidebar from "../componentes/sidebar/sidebar";
import "./favoritos.css";

type Schedule = {
  id: number;
  nombre: string;
  semestre: string;
  periodo: string;
  materias: number;
  dias: number;
  autor: string;
  origen: "propio" | "comunidad";
  asignaturas: {
    nombre: string;
    profesor: string;
    grupo: string;
    dia: string;
    inicio: string;
    fin: string;
  }[];
};

const DEMO_SCHEDULES: Schedule[] = [
  {
    id: 1,
    nombre: "Mi horario de MAC",
    semestre: "Cuarto semestre",
    periodo: "2026-2",
    materias: 6,
    dias: 5,
    autor: "Tú",
    origen: "propio",
    asignaturas: [
      {
        nombre: "Administración de Bases de Datos",
        profesor: "Profesor de demostración",
        grupo: "1451",
        dia: "Lunes",
        inicio: "07:00",
        fin: "09:00",
      },
      {
        nombre: "Optimización",
        profesor: "Profesor de demostración",
        grupo: "1452",
        dia: "Martes",
        inicio: "09:00",
        fin: "11:00",
      },
      {
        nombre: "Programación Orientada a Objetos",
        profesor: "Profesor de demostración",
        grupo: "1453",
        dia: "Miércoles",
        inicio: "11:00",
        fin: "13:00",
      },
    ],
  },
  {
    id: 2,
    nombre: "Horario equilibrado",
    semestre: "Cuarto semestre",
    periodo: "2026-2",
    materias: 6,
    dias: 5,
    autor: "Estudiante de la comunidad",
    origen: "comunidad",
    asignaturas: [
      {
        nombre: "Administración de Bases de Datos",
        profesor: "Profesor de demostración",
        grupo: "1451",
        dia: "Lunes",
        inicio: "09:00",
        fin: "11:00",
      },
      {
        nombre: "Optimización",
        profesor: "Profesor de demostración",
        grupo: "1452",
        dia: "Martes",
        inicio: "07:00",
        fin: "09:00",
      },
      {
        nombre: "Programación Orientada a Objetos",
        profesor: "Profesor de demostración",
        grupo: "1453",
        dia: "Jueves",
        inicio: "11:00",
        fin: "13:00",
      },
    ],
  },
  {
    id: 3,
    nombre: "Horario de mañanas",
    semestre: "Segundo semestre",
    periodo: "2026-2",
    materias: 5,
    dias: 4,
    autor: "Estudiante de la comunidad",
    origen: "comunidad",
    asignaturas: [
      {
        nombre: "Matemáticas",
        profesor: "Profesor de demostración",
        grupo: "1251",
        dia: "Lunes",
        inicio: "07:00",
        fin: "09:00",
      },
      {
        nombre: "Álgebra superior",
        profesor: "Profesor de demostración",
        grupo: "1252",
        dia: "Miércoles",
        inicio: "09:00",
        fin: "11:00",
      },
    ],
  },
];

type Filter = "todos" | "propios" | "comunidad";

export default function FavoritosPage() {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [favorites, setFavorites] = useState<number[]>([1]);
  const [selectedSchedule, setSelectedSchedule] =
    useState<number | null>(null);

  const filteredSchedules = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return DEMO_SCHEDULES.filter((schedule) => {
      const matchesSearch =
        schedule.nombre.toLowerCase().includes(normalizedSearch) ||
        schedule.semestre.toLowerCase().includes(normalizedSearch) ||
        schedule.autor.toLowerCase().includes(normalizedSearch) ||
        schedule.asignaturas.some((subject) =>
          subject.nombre.toLowerCase().includes(normalizedSearch)
        );

      const matchesFilter =
        filter === "todos" ||
        (filter === "propios" && favorites.includes(schedule.id)) ||
        (filter === "comunidad" &&
          schedule.origen === "comunidad");

      return matchesSearch && matchesFilter;
    });
  }, [search, filter, favorites]);

  const ownFavorites = filteredSchedules.filter((schedule) =>
    favorites.includes(schedule.id)
  );

  const communitySchedules = filteredSchedules.filter(
    (schedule) =>
      schedule.origen === "comunidad" &&
      !favorites.includes(schedule.id)
  );

  const toggleFavorite = (id: number) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((favoriteId) => favoriteId !== id)
        : [...previous, id]
    );
  };

  const useSchedule = (id: number) => {
    router.push(
      `/dashboard/horarios?horarioId=${id}&origen=favoritos`
    );
  };

  const renderCard = (schedule: Schedule) => {
    const isFavorite = favorites.includes(schedule.id);
    const isExpanded = selectedSchedule === schedule.id;

    return (
      <article className="favorite-card" key={schedule.id}>
        <div className="favorite-card-top">
          <div className="favorite-card-icon">
            <CalendarDays size={22} />
          </div>

          <button
            className={`favorite-bookmark ${
              isFavorite ? "is-favorite" : ""
            }`}
            onClick={() => toggleFavorite(schedule.id)}
            aria-label={
              isFavorite
                ? "Quitar de favoritos"
                : "Agregar a favoritos"
            }
          >
            {isFavorite ? (
              <BookmarkCheck size={21} />
            ) : (
              <Bookmark size={21} />
            )}
          </button>
        </div>

        <div className="favorite-card-content">
          <div className="favorite-card-labels">
            <span
              className={`schedule-origin ${
                schedule.origen === "propio"
                  ? "origin-own"
                  : "origin-community"
              }`}
            >
              {schedule.origen === "propio"
                ? "Mi horario"
                : "Comunidad"}
            </span>

            <span className="schedule-period">
              {schedule.periodo}
            </span>
          </div>

          <h3>{schedule.nombre}</h3>

          <p className="favorite-semester">
            {schedule.semestre}
          </p>

          <div className="favorite-card-stats">
            <span>
              <BookOpen size={15} />
              {schedule.materias} materias
            </span>

            <span>
              <CalendarDays size={15} />
              {schedule.dias} días
            </span>
          </div>

          <div className="favorite-author">
            <Users size={15} />
            <span>Creado por: {schedule.autor}</span>
          </div>
        </div>

        {isExpanded && (
          <div className="favorite-preview">
            <div className="favorite-preview-heading">
              <strong>Materias del horario</strong>

              <button
                onClick={() => setSelectedSchedule(null)}
                aria-label="Cerrar vista previa"
              >
                <X size={17} />
              </button>
            </div>

            {schedule.asignaturas.map((subject, index) => (
              <div
                className="favorite-subject"
                key={`${schedule.id}-${index}`}
              >
                <div>
                  <strong>{subject.nombre}</strong>
                  <span>
                    {subject.profesor} · Grupo {subject.grupo}
                  </span>
                </div>

                <div className="favorite-subject-time">
                  <span>{subject.dia}</span>
                  <span>
                    {subject.inicio} - {subject.fin}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="favorite-card-actions">
          <button
            className="favorite-view-button"
            onClick={() =>
              setSelectedSchedule(
                isExpanded ? null : schedule.id
              )
            }
          >
            <Eye size={16} />
            {isExpanded ? "Ocultar" : "Ver horario"}
          </button>

          <button
            className="favorite-use-button"
            onClick={() => useSchedule(schedule.id)}
          >
            Utilizar
            <ArrowRight size={16} />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="favorites-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="favorites-main">
        <header className="favorites-header">
          <div>
            <span className="favorites-breadcrumb">
              CCD Acatlán / Organización académica
            </span>

            <h1>Horarios favoritos</h1>

            <p>
              Guarda tus horarios y descubre nuevas
              configuraciones compartidas por la comunidad.
            </p>
          </div>

          <button
            className="favorites-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir menú"
          >
            <span />
            <span />
            <span />
          </button>
        </header>

        <section className="favorites-hero">
          <div className="favorites-hero-icon">
            <Sparkles size={27} />
          </div>

          <div>
            <span>COMUNIDAD ACADÉMICA</span>
            <h2>Tu próximo horario puede estar aquí</h2>
            <p>
              Explora las configuraciones de otros estudiantes
              y encuentra una distribución que se adapte a ti.
            </p>
          </div>
        </section>

        <section className="favorites-overview">
          <div className="favorites-overview-card">
            <div className="overview-icon">
              <BookmarkCheck size={21} />
            </div>
            <div>
              <span>Mis favoritos</span>
              <strong>{favorites.length}</strong>
            </div>
          </div>

          <div className="favorites-overview-card">
            <div className="overview-icon">
              <Users size={21} />
            </div>
            <div>
              <span>Horarios de comunidad</span>
              <strong>
                {
                  DEMO_SCHEDULES.filter(
                    (schedule) => schedule.origen === "comunidad"
                  ).length
                }
              </strong>
            </div>
          </div>
        </section>

        <section className="favorites-library">
          <div className="favorites-library-heading">
            <div>
              <h2>Explora horarios</h2>
              <p>
                Encuentra una opción, guárdala o reutilízala.
              </p>
            </div>
          </div>

          <div className="favorites-toolbar">
            <div className="favorites-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Buscar horario, materia o profesor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button onClick={() => setSearch("")}>
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="favorites-filter">
              <SlidersHorizontal size={17} />

              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value as Filter)
                }
                aria-label="Filtrar horarios"
              >
                <option value="todos">Todos</option>
                <option value="propios">Mis favoritos</option>
                <option value="comunidad">
                  Podrían interesarte
                </option>
              </select>
            </div>
          </div>

          <div className="favorites-demo-notice">
            <InfoIcon />
            <span>
              Datos ficticios de demostración. La información
              todavía no está conectada al backend.
            </span>
          </div>

          {(filter === "todos" || filter === "propios") && (
            <section className="favorite-group">
              <div className="favorite-group-heading">
                <div>
                  <h3>Mis favoritos</h3>
                  <p>Horarios que has guardado.</p>
                </div>

                <span>{ownFavorites.length} horarios</span>
              </div>

              {ownFavorites.length > 0 ? (
                <div className="favorites-grid">
                  {ownFavorites.map(renderCard)}
                </div>
              ) : (
                <div className="favorites-empty">
                  <Bookmark size={27} />
                  <h3>Aún no tienes favoritos</h3>
                  <p>
                    Guarda horarios de la comunidad para
                    encontrarlos fácilmente aquí.
                  </p>
                </div>
              )}
            </section>
          )}

          {(filter === "todos" || filter === "comunidad") && (
            <section className="favorite-group">
              <div className="favorite-group-heading">
                <div>
                  <h3>Podrían interesarte</h3>
                  <p>
                    Horarios compartidos por otros estudiantes.
                  </p>
                </div>

                <span>
                  {communitySchedules.length} horarios
                </span>
              </div>

              {communitySchedules.length > 0 ? (
                <div className="favorites-grid">
                  {communitySchedules.map(renderCard)}
                </div>
              ) : (
                <div className="favorites-empty">
                  <Search size={27} />
                  <h3>No encontramos horarios</h3>
                  <p>
                    Intenta cambiar tu búsqueda o los filtros.
                  </p>
                </div>
              )}
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

function InfoIcon() {
  return <Sparkles size={17} />;
}

"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays, Clock3, SlidersHorizontal, GraduationCap, Users, Plus, X,
  Sparkles, Bookmark, BookOpen, Coffee, RefreshCw, Trophy, ChevronDown,
  Info, Menu, Check, Search,
} from "lucide-react";

import "./horarios.css";
import Sidebar from "../componentes/sidebar/sidebar";

type Materia = { id: number; clave: string; nombre: string; creditos: number };
type Clase = {
  id: number; materiaId: number; dia: number; inicio: string; fin: string;
  materia: string; profesor: string; salon: string; color: string;
};
type Propuesta = { id: number; nombre: string; puntuacion: number; descripcion: string; clases: Clase[] };
type BloqueLibre = { id: number; dia: number; inicio: string; fin: string };

const materias: Materia[] = [
  { id: 1, clave: "1206", nombre: "Álgebra Lineal", creditos: 12 },
  { id: 2, clave: "1207", nombre: "Cálculo Diferencial", creditos: 10 },
  { id: 3, clave: "1208", nombre: "Programación I", creditos: 8 },
  { id: 4, clave: "1209", nombre: "Matemáticas Discretas", creditos: 10 },
  { id: 5, clave: "1210", nombre: "Introducción a la Computación", creditos: 8 },
];
const profesores = ["Dr. Carlos Hernández", "Mtra. Laura Martínez", "Ing. Roberto Sánchez", "Mtro. Eduardo Ramírez"];
const dias = [{ id: 1, nombre: "Lunes", corto: "Lun" }, { id: 2, nombre: "Martes", corto: "Mar" }, { id: 3, nombre: "Miércoles", corto: "Mié" }, { id: 4, nombre: "Jueves", corto: "Jue" }, { id: 5, nombre: "Viernes", corto: "Vie" }];
const horas = Array.from({ length: 11 }, (_, i) => i + 7);
const propuestas: Propuesta[] = [
  { id: 1, nombre: "Horario recomendado", puntuacion: 96, descripcion: "La combinación que mejor se ajusta a tus preferencias.", clases: [
    { id: 1, materiaId: 1, dia: 1, inicio: "07:00", fin: "09:00", materia: "Álgebra Lineal", profesor: profesores[0], salon: "A-101", color: "blue" },
    { id: 2, materiaId: 3, dia: 1, inicio: "09:00", fin: "11:00", materia: "Programación I", profesor: profesores[1], salon: "L-204", color: "pink" },
    { id: 3, materiaId: 2, dia: 2, inicio: "08:00", fin: "10:00", materia: "Cálculo Diferencial", profesor: profesores[2], salon: "A-105", color: "green" },
    { id: 4, materiaId: 4, dia: 3, inicio: "07:00", fin: "09:00", materia: "Matemáticas Discretas", profesor: profesores[1], salon: "A-202", color: "purple" },
    { id: 5, materiaId: 5, dia: 4, inicio: "09:00", fin: "11:00", materia: "Introducción a la Computación", profesor: profesores[0], salon: "L-201", color: "yellow" },
  ] },
  { id: 2, nombre: "Alternativa 02", puntuacion: 89, descripcion: "Distribución equilibrada durante la semana.", clases: [
    { id: 6, materiaId: 1, dia: 1, inicio: "09:00", fin: "11:00", materia: "Álgebra Lineal", profesor: profesores[0], salon: "A-101", color: "blue" },
    { id: 7, materiaId: 3, dia: 2, inicio: "07:00", fin: "09:00", materia: "Programación I", profesor: profesores[1], salon: "L-204", color: "pink" },
    { id: 8, materiaId: 2, dia: 3, inicio: "09:00", fin: "11:00", materia: "Cálculo Diferencial", profesor: profesores[2], salon: "A-105", color: "green" },
    { id: 9, materiaId: 4, dia: 4, inicio: "07:00", fin: "09:00", materia: "Matemáticas Discretas", profesor: profesores[1], salon: "A-202", color: "purple" },
    { id: 10, materiaId: 5, dia: 5, inicio: "09:00", fin: "11:00", materia: "Introducción a la Computación", profesor: profesores[0], salon: "L-201", color: "yellow" },
  ] },
  { id: 3, nombre: "Alternativa 03", puntuacion: 84, descripcion: "Una opción con clases distribuidas en distintos días.", clases: [
    { id: 11, materiaId: 1, dia: 1, inicio: "08:00", fin: "10:00", materia: "Álgebra Lineal", profesor: profesores[0], salon: "A-101", color: "blue" },
    { id: 12, materiaId: 3, dia: 2, inicio: "08:00", fin: "10:00", materia: "Programación I", profesor: profesores[1], salon: "L-204", color: "pink" },
    { id: 13, materiaId: 2, dia: 3, inicio: "07:00", fin: "09:00", materia: "Cálculo Diferencial", profesor: profesores[2], salon: "A-105", color: "green" },
    { id: 14, materiaId: 4, dia: 4, inicio: "08:00", fin: "10:00", materia: "Matemáticas Discretas", profesor: profesores[1], salon: "A-202", color: "purple" },
    { id: 15, materiaId: 5, dia: 5, inicio: "07:00", fin: "09:00", materia: "Introducción a la Computación", profesor: profesores[0], salon: "L-201", color: "yellow" },
  ] },
];
const toMinutes = (time: string) => { const [h, m] = time.split(":").map(Number); return h * 60 + m; };

export default function HorariosPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [seleccionadas, setSeleccionadas] = useState<number[]>([1, 2, 3, 4]);
  const [prioritarias, setPrioritarias] = useState<number[]>([1, 3]);
  const [preferidos, setPreferidos] = useState<string[]>([profesores[1]]);
  const [excluidos, setExcluidos] = useState<string[]>([]);
  const [modoProfesor, setModoProfesor] = useState<"preferidos" | "excluidos">("preferidos");
  const [horaInicio, setHoraInicio] = useState("07:00");
  const [horaFin, setHoraFin] = useState("18:00");
  const [diasLibres, setDiasLibres] = useState<number[]>([5]);
  const [bloques, setBloques] = useState<BloqueLibre[]>([]);
  const [compacto, setCompacto] = useState(true);
  const [evitarHuecos, setEvitarHuecos] = useState(true);
  const [activa, setActiva] = useState(1);
  const [guardados, setGuardados] = useState<number[]>([]);
  const [modal, setModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [generado, setGenerado] = useState(true);
  const actual = propuestas.find((p) => p.id === activa) ?? propuestas[0];
  const creditos = materias.filter((m) => seleccionadas.includes(m.id)).reduce((s, m) => s + m.creditos, 0);
  const materiasFiltradas = useMemo(() => materias.filter((m) => `${m.nombre} ${m.clave}`.toLowerCase().includes(busqueda.toLowerCase())), [busqueda]);

  const toggleMateria = (id: number) => {
    setSeleccionadas((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    setPrioritarias((prev) => prev.filter((x) => x !== id));
  };
  const toggleProfesor = (name: string) => {
    if (modoProfesor === "preferidos") {
      setPreferidos((prev) => prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]);
      setExcluidos((prev) => prev.filter((x) => x !== name));
    } else {
      setExcluidos((prev) => prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]);
      setPreferidos((prev) => prev.filter((x) => x !== name));
    }
  };
  const generar = () => {
    if (!seleccionadas.length) return alert("Selecciona al menos una asignatura.");
    if (toMinutes(horaInicio) >= toMinutes(horaFin)) return alert("La hora de salida debe ser posterior a la de entrada.");
    // Sustituir por la llamada al endpoint real del generador.
    setActiva(1); setGenerado(true);
  };
  const guardar = (id: number) => setGuardados((prev) => prev.includes(id) ? prev : [...prev, id]);
  const top = (time: string, mini: boolean) => ((toMinutes(time) - 420) / 60) * (mini ? 31 : 58);
  const height = (start: string, end: string, mini: boolean) => ((toMinutes(end) - toMinutes(start)) / 60) * (mini ? 31 : 58);

  const calendario = (clases: Clase[], mini = false) => (
    <div className={`calendar-scroll ${mini ? "mini-calendar" : ""}`}>
      <div className="week-calendar">
        <div className="time-track"><div className="day-heading time-heading">Hora</div>{horas.map((h) => <div className="time-label" key={h}>{String(h).padStart(2, "0")}:00</div>)}</div>
        {dias.map((dia) => <div className="day-track" key={dia.id}>
          <div className="day-heading">{mini ? dia.corto : dia.nombre}</div>
          <div className="day-canvas">
            {horas.map((h) => <div className="hour-line" key={h} />)}
            {diasLibres.includes(dia.id) && !mini && <div className="free-day-label"><Coffee size={15} />Día libre</div>}
            {clases.filter((c) => c.dia === dia.id).map((c) => <div key={c.id} className={`class-block block-${c.color}`} style={{ top: `${top(c.inicio, mini)}px`, height: `${height(c.inicio, c.fin, mini)}px` }} title={`${c.materia} | ${c.profesor} | ${c.salon}`}>
              <strong>{c.materia}</strong>{!mini && <><span>{c.salon}</span><small>{c.inicio} - {c.fin}</small></>}{mini && <small>{c.inicio}</small>}
            </div>)}
          </div>
        </div>)}
      </div>
    </div>
  );

  return <div className="schedule-layout">
    <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <main className="schedule-main">
      <header className="schedule-topbar">
        <button className="mobile-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Abrir menú"><Menu size={20} /></button>
        <div className="page-heading"><div className="breadcrumb">Panel principal <span>/</span> Gestión académica <span>/</span> Horarios</div><h1>Generador de horarios</h1><p>Encuentra la combinación de clases que mejor se adapte a tu semestre.</p></div>
        <button className="period-pill"><CalendarDays size={19} /><span><small>Periodo académico</small><strong>2025-1</strong></span><ChevronDown size={16} /></button>
      </header>

      <div className="schedule-workspace">
        <aside className="configuration-panel">
          <div className="panel-intro"><div className="intro-icon"><SlidersHorizontal size={20} /></div><div><h2>Configura tu horario</h2><p>Personaliza los criterios de búsqueda.</p></div></div>
          <section className="config-section">
            <div className="section-heading"><GraduationCap size={18} /><h3>Materias a cursar</h3><span className="section-count">{seleccionadas.length}</span></div>
            <p className="section-help">Selecciona las asignaturas que deseas incluir.</p>
            <div className="subject-search"><Search size={15} /><input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar asignatura..." /></div>
            <div className="subject-list">{materiasFiltradas.map((m) => <div className="subject-row" key={m.id}>
              <label className="subject-check"><input type="checkbox" checked={seleccionadas.includes(m.id)} onChange={() => toggleMateria(m.id)} /><span className="custom-check"><Check size={12} /></span><span className="subject-name">{m.nombre}<small>{m.clave} · {m.creditos} créditos</small></span></label>
              {seleccionadas.includes(m.id) && <button className={`priority-button ${prioritarias.includes(m.id) ? "is-priority" : ""}`} onClick={() => setPrioritarias((prev) => prev.includes(m.id) ? prev.filter((x) => x !== m.id) : [...prev, m.id])} title="Marcar como prioritaria"><Sparkles size={13} /></button>}
            </div>)}{!materiasFiltradas.length && <p className="no-results">No se encontraron asignaturas.</p>}</div>
            <p className="micro-hint"><Sparkles size={12} /> Marca con la estrella las materias prioritarias.</p>
          </section>
          <section className="config-section">
            <div className="section-heading"><Users size={18} /><h3>Preferencias de profesores</h3></div>
            <div className="segmented-tabs"><button className={modoProfesor === "preferidos" ? "active" : ""} onClick={() => setModoProfesor("preferidos")}>Preferidos <span>{preferidos.length}</span></button><button className={modoProfesor === "excluidos" ? "active" : ""} onClick={() => setModoProfesor("excluidos")}>Excluidos <span>{excluidos.length}</span></button></div>
            <div className="select-wrap"><select value="" onChange={(e) => e.target.value && toggleProfesor(e.target.value)}><option value="">Seleccionar profesor...</option>{profesores.map((p) => <option key={p}>{p}</option>)}</select><ChevronDown size={15} /></div>
            <div className="chip-list">{(modoProfesor === "preferidos" ? preferidos : excluidos).map((p) => <span className="person-chip" key={p}>{p}<button onClick={() => toggleProfesor(p)}><X size={12} /></button></span>)}{!(modoProfesor === "preferidos" ? preferidos : excluidos).length && <span className="empty-chip-text">No has seleccionado profesores.</span>}</div>
          </section>
          <section className="config-section"><div className="section-heading"><Clock3 size={18} /><h3>Disponibilidad horaria</h3></div><p className="section-help">Define el rango de horas en el que puedes asistir.</p><div className="time-range"><label><span>Hora de entrada</span><input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} /></label><label><span>Hora de salida</span><input type="time" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} /></label></div></section>
          <section className="config-section"><div className="section-heading"><Coffee size={18} /><h3>Bloques libres</h3></div><p className="section-help">Periodos en los que no deseas tener clases.</p>
            {bloques.map((b) => <div className="free-block-row" key={b.id}><select value={b.dia} onChange={(e) => setBloques((prev) => prev.map((x) => x.id === b.id ? { ...x, dia: Number(e.target.value) } : x))}>{dias.map((d) => <option key={d.id} value={d.id}>{d.corto}</option>)}</select><input type="time" value={b.inicio} onChange={(e) => setBloques((prev) => prev.map((x) => x.id === b.id ? { ...x, inicio: e.target.value } : x))} /><input type="time" value={b.fin} onChange={(e) => setBloques((prev) => prev.map((x) => x.id === b.id ? { ...x, fin: e.target.value } : x))} /><button className="remove-block" onClick={() => setBloques((prev) => prev.filter((x) => x.id !== b.id))}><X size={14} /></button></div>)}
            <button className="add-block-button" onClick={() => setBloques((prev) => [...prev, { id: Date.now(), dia: 1, inicio: "13:00", fin: "15:00" }])}><Plus size={14} /> Agregar bloque libre</button>
          </section>
          <section className="config-section"><div className="section-heading"><CalendarDays size={18} /><h3>Días libres deseados</h3></div><div className="weekday-picker">{dias.map((d) => <button key={d.id} className={diasLibres.includes(d.id) ? "chosen" : ""} onClick={() => setDiasLibres((prev) => prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id])}>{d.corto}</button>)}</div></section>
          <section className="config-section config-last"><div className="section-heading"><SlidersHorizontal size={18} /><h3>Distribución del horario</h3></div><div className="toggle-row"><div><strong>Horario compacto</strong><small>Priorizar clases continuas.</small></div><button className={`switch ${compacto ? "checked" : ""}`} onClick={() => setCompacto(!compacto)}><i /></button></div><div className="toggle-row"><div><strong>Evitar horas muertas</strong><small>Reducir espacios entre clases.</small></div><button className={`switch ${evitarHuecos ? "checked" : ""}`} onClick={() => setEvitarHuecos(!evitarHuecos)}><i /></button></div></section>
          <button className="generate-button" onClick={generar}><Sparkles size={17} /> Generar horarios</button><div className="config-note"><Info size={13} /> Las preferencias se utilizarán al generar las propuestas.</div>
        </aside>

        <section className="results-column">
          {!generado ? <div className="empty-results"><div><CalendarDays size={32} /></div><h2>Tu próximo horario comienza aquí</h2><p>Selecciona tus materias y preferencias para generar propuestas compatibles.</p><button onClick={generar}>Generar mi horario <Sparkles size={16} /></button></div> : <>
            <div className="recommended-card">
              <div className="recommended-header"><div className="recommended-heading-icon"><Trophy size={22} /></div><div className="recommended-heading-text"><div className="eyebrow">MEJOR COINCIDENCIA</div><h2>{actual.nombre}</h2><p>{actual.descripcion}</p></div><div className="score-pill"><Sparkles size={14} /><strong>{actual.puntuacion}</strong><small>/ 100</small></div></div>
              <div className="calendar-section"><div className="calendar-title-row"><div><h3>Distribución semanal</h3><p>Vista de lunes a viernes · 07:00 a 18:00</p></div><span className="calendar-period">2025-1</span></div>{calendario(actual.clases)}<div className="calendar-legend"><span><i className="legend-blue" /> Matemáticas</span><span><i className="legend-pink" /> Computación</span><span><i className="legend-purple" /> Otras asignaturas</span></div></div>
              <div className="course-details"><div className="course-details-heading"><h3><BookOpen size={17} /> Asignaturas incluidas</h3><span>{actual.clases.length} materias</span></div><div className="course-list">{actual.clases.map((c) => <div className="course-row" key={c.id}><i className={`course-color color-${c.color}`} /><div className="course-main"><strong>{c.materia}</strong><small>{c.profesor}</small></div><div className="course-schedule"><strong>{dias.find((d) => d.id === c.dia)?.corto} · {c.inicio} - {c.fin}</strong><small>Salón {c.salon}</small></div></div>)}</div></div>
              <div className="schedule-footer"><div className="stat"><BookOpen size={17} /><span><strong>{seleccionadas.length}</strong><small>Materias</small></span></div><div className="stat"><GraduationCap size={18} /><span><strong>{creditos}</strong><small>Créditos seleccionados</small></span></div><div className="stat"><CalendarDays size={17} /><span><strong>{new Set(actual.clases.map((c) => c.dia)).size}</strong><small>Días con clases</small></span></div><button className={`save-main-button ${guardados.includes(actual.id) ? "saved" : ""}`} onClick={() => guardar(actual.id)}><Bookmark size={16} />{guardados.includes(actual.id) ? "Horario guardado" : "Guardar horario"}</button></div>
            </div>
            <div className="alternatives-section"><div className="alternatives-header"><div><div className="eyebrow">MÁS OPCIONES</div><h2>Horarios alternativos</h2><p>Compara otras combinaciones antes de elegir.</p></div><button className="regenerate-button" onClick={generar}><RefreshCw size={15} /> Regenerar</button></div>
              <div className="alternatives-grid">{propuestas.filter((p) => p.id !== 1).map((p) => <article className="alternative-card" key={p.id}><div className="alternative-card-top"><div><span className="alternative-label"><CalendarDays size={14} /> {p.nombre}</span><p>{p.descripcion}</p></div><span className="alternative-rating">{p.puntuacion}<small>/100</small></span></div>{calendario(p.clases, true)}<div className="alternative-summary"><span><BookOpen size={14} /> {p.clases.length} materias</span><span><Clock3 size={14} /> Desde {p.clases.map((c) => c.inicio).sort()[0]}</span></div><div className="alternative-buttons"><button className="view-alternative" onClick={() => { setActiva(p.id); setModal(true); }}>Ver horario</button><button className={`save-alternative ${guardados.includes(p.id) ? "saved" : ""}`} onClick={() => guardar(p.id)}><Bookmark size={14} />{guardados.includes(p.id) ? "Guardado" : "Guardar"}</button></div></article>)}</div>
            </div>
          </>}
        </section>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onClick={() => setModal(false)}><div className="schedule-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setModal(false)}><X size={19} /></button><div className="eyebrow">VISTA DE PROPUESTA</div><h2>{actual.nombre}</h2><p>{actual.descripcion}</p>{calendario(actual.clases, true)}<div className="modal-course-list">{actual.clases.map((c) => <div key={c.id}><strong>{c.materia}</strong><span>{dias.find((d) => d.id === c.dia)?.nombre} · {c.inicio} - {c.fin} · {c.salon}</span></div>)}</div><button className="generate-button" onClick={() => setModal(false)}>Cerrar</button></div></div>}
  </div>;
}

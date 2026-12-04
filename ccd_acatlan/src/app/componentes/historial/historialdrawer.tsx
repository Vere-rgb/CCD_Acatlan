"use client";

import { useEffect, useState } from "react";

import {
  X,
  BookOpen,
  Save,
  GraduationCap,
  RotateCcw,
} from "lucide-react";
import { HistoryRecord, HistoryStatus } from "@/app/historial/page";

;

interface Props {
  open: boolean;
  record: HistoryRecord | null;
  onClose: () => void;
  onSave: (data: Omit<HistoryRecord, "id">) => void;
}

const subjects = [
  {
    clave: "1106",
    nombre: "Álgebra Superior",
    creditos: 12,
    semestre: 1,
  },
  {
    clave: "1107",
    nombre: "Cálculo I",
    creditos: 12,
    semestre: 1,
  },
  {
    clave: "1112",
    nombre: "Programación I",
    creditos: 10,
    semestre: 1,
  },
  {
    clave: "1206",
    nombre: "Álgebra Lineal",
    creditos: 12,
    semestre: 2,
  },
  {
    clave: "1207",
    nombre: "Cálculo II",
    creditos: 12,
    semestre: 2,
  },
  {
    clave: "1411",
    nombre: "Cálculo IV",
    creditos: 12,
    semestre: 4,
  },
  {
    clave: "1514",
    nombre: "Optimización I",
    creditos: 12,
    semestre: 5,
  },
  {
    clave: "1607",
    nombre: "Desarrollo Web",
    creditos: 6,
    semestre: 6,
  },
  {
    clave: "1608",
    nombre: "Ecuaciones Diferenciales II",
    creditos: 8,
    semestre: 6,
  },
  {
    clave: "1610",
    nombre: "Procesos Estocásticos",
    creditos: 12,
    semestre: 6,
  },
];

const periods = [
  { id: 1, clave: "2024-1" },
  { id: 2, clave: "2024-2" },
  { id: 3, clave: "2025-1" },
  { id: 4, clave: "2025-2" },
  { id: 5, clave: "2026-1" },
  { id: 6, clave: "2026-2" },
];

export default function HistoryDrawer({
  open,
  record,
  onClose,
  onSave,
}: Props) {
  const [claveAsignatura, setClaveAsignatura] = useState("");
  const [periodo, setPeriodo] = useState("");
  const [estatus, setEstatus] =
    useState<HistoryStatus>("APROBADA");

  const [esRecursamiento, setEsRecursamiento] =
    useState(false);

  const [error, setError] = useState("");

  const selectedSubject = subjects.find(
    (subject) => subject.clave === claveAsignatura
  );

  const selectedPeriod = periods.find(
    (period) => period.clave === periodo
  );

  useEffect(() => {
    if (!open) return;

    if (record) {
      setClaveAsignatura(record.claveAsignatura);
      setPeriodo(record.periodo);
      setEstatus(record.estatus);
      setEsRecursamiento(record.esRecursamiento);
    } else {
      setClaveAsignatura("");
      setPeriodo("");
      setEstatus("APROBADA");
      setEsRecursamiento(false);
    }

    setError("");
  }, [open, record]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!selectedSubject || !selectedPeriod) {
      setError("Selecciona una asignatura y un periodo.");
      return;
    }

    onSave({
      claveAsignatura: selectedSubject.clave,
      nombreAsignatura: selectedSubject.nombre,
      creditos: selectedSubject.creditos,
      semestreId: selectedPeriod.id,
      periodo: selectedPeriod.clave,
      estatus,
      esRecursamiento,
    });
  };

  if (!open) return null;

  return (
    <div className="history-drawer-layer">
      <button
        className="history-drawer-overlay"
        type="button"
        onClick={onClose}
        aria-label="Cerrar panel"
      />

      <aside
        className="history-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-drawer-title"
      >
        <header className="history-drawer-header">
          <div className="history-drawer-heading">
            <div className="history-drawer-icon">
              <BookOpen size={21} />
            </div>

            <div>
              <h2 id="history-drawer-title">
                {record ? "Editar asignatura" : "Registrar asignatura"}
              </h2>

              <p>
                {record
                  ? "Actualiza la información del registro."
                  : "Agrega una asignatura a tu historial."}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="history-drawer-close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </header>

        <form
          className="history-drawer-form"
          onSubmit={handleSubmit}
        >
          <div className="history-drawer-content">
            <div className="history-form-section">
              <div className="history-form-section-heading">
                <GraduationCap size={19} />

                <div>
                  <h3>Información académica</h3>
                  <p>Selecciona la materia y el periodo cursado.</p>
                </div>
              </div>

              <div className="history-form-field">
                <label htmlFor="history-subject">
                  Asignatura <span>*</span>
                </label>

                <select
                  id="history-subject"
                  value={claveAsignatura}
                  onChange={(event) =>
                    setClaveAsignatura(event.target.value)
                  }
                  required
                >
                  <option value="">
                    Selecciona una asignatura
                  </option>

                  {subjects.map((subject) => (
                    <option
                      key={subject.clave}
                      value={subject.clave}
                    >
                      {subject.nombre} ({subject.clave})
                    </option>
                  ))}
                </select>

                <small>
                  La información de la materia se obtiene del catálogo.
                </small>
              </div>

              {selectedSubject && (
                <div className="history-subject-preview">
                  <div className="history-subject-preview-icon">
                    <BookOpen size={20} />
                  </div>

                  <div>
                    <strong>{selectedSubject.nombre}</strong>

                    <span>
                      {selectedSubject.creditos} créditos ·
                      Semestre {selectedSubject.semestre} del plan
                    </span>
                  </div>
                </div>
              )}

              <div className="history-form-field">
                <label htmlFor="history-period">
                  Periodo académico <span>*</span>
                </label>

                <select
                  id="history-period"
                  value={periodo}
                  onChange={(event) =>
                    setPeriodo(event.target.value)
                  }
                  required
                >
                  <option value="">
                    Selecciona el periodo cursado
                  </option>

                  {periods.map((period) => (
                    <option
                      key={period.id}
                      value={period.clave}
                    >
                      {period.clave}
                    </option>
                  ))}
                </select>

                <small>
                  Periodo en el que cursaste la asignatura.
                </small>
              </div>
            </div>

            <div className="history-form-divider" />

            <div className="history-form-section">
              <div className="history-form-section-heading">
                <GraduationCap size={19} />

                <div>
                  <h3>Resultado académico</h3>
                  <p>Indica el estado obtenido en la asignatura.</p>
                </div>
              </div>

              <div className="history-form-field">
                <label htmlFor="history-status">
                  Estatus <span>*</span>
                </label>

                <select
                  id="history-status"
                  value={estatus}
                  onChange={(event) =>
                    setEstatus(
                      event.target.value as HistoryStatus
                    )
                  }
                >
                  <option value="APROBADA">Aprobada</option>
                  <option value="NO_APROBADA">No aprobada</option>
                  <option value="PENDIENTE">
                    Pendiente de resultado
                  </option>
                </select>
              </div>

              <div className="history-recursion-field">
                <div className="history-recursion-info">
                  <div className="history-recursion-icon">
                    <RotateCcw size={18} />
                  </div>

                  <div>
                    <strong>Recursamiento</strong>
                    <span>
                      ¿Volviste a cursar esta asignatura?
                    </span>
                  </div>
                </div>

                <label className="history-switch">
                  <input
                    type="checkbox"
                    checked={esRecursamiento}
                    onChange={(event) =>
                      setEsRecursamiento(event.target.checked)
                    }
                  />

                  <span className="history-switch-slider" />
                </label>
              </div>
            </div>

            {error && (
              <div className="history-form-error" role="alert">
                {error}
              </div>
            )}

            <div className="history-privacy-note">
              <span className="history-privacy-icon">
                <BookOpen size={17} />
              </span>

              <p>
                El registro se asociará a tu cuenta. No necesitas
                ingresar nuevamente tus datos personales.
              </p>
            </div>
          </div>

          <footer className="history-drawer-footer">
            <button
              type="button"
              className="history-drawer-cancel"
              onClick={onClose}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="history-drawer-submit"
            >
              <Save size={17} />

              {record ? "Guardar cambios" : "Guardar asignatura"}
            </button>
          </footer>
        </form>
      </aside>
    </div>
  );
}
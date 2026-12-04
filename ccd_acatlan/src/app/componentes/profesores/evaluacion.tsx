
"use client";

import { useState, type FormEvent } from "react";
import { Send, LoaderCircle } from "lucide-react";

import "./evaluation-form.css";

export interface EvaluationOption {
  id: number;
  nombre: string;
}

export interface EvaluationPayload {
  profesor_id: number;
  materia_id: number;
  semestre_id: number;
  actividades_interes: number;
  cobertura_temario: number;
  carga_trabajo_tareas: number;
  trato_cordial_empatia: boolean;
  dominio_temas: boolean;
}

interface EvaluationFormProps {
  professorId: number;
  materias: EvaluationOption[];
  semestres: EvaluationOption[];
  onSubmit: (data: EvaluationPayload) => Promise<void>;
}

export default function EvaluationForm({
  professorId,
  materias,
  semestres,
  onSubmit,
}: EvaluationFormProps) {
  const [materiaId, setMateriaId] = useState("");
  const [semestreId, setSemestreId] = useState("");

  const [actividadesInteres, setActividadesInteres] = useState("");
  const [coberturaTemario, setCoberturaTemario] = useState("");
  const [cargaTrabajo, setCargaTrabajo] = useState("");

  const [tratoCordial, setTratoCordial] = useState("");
  const [dominioTemas, setDominioTemas] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !materiaId ||
      !semestreId ||
      actividadesInteres === "" ||
      coberturaTemario === "" ||
      cargaTrabajo === "" ||
      tratoCordial === "" ||
      dominioTemas === ""
    ) {
      setError("Completa todos los campos de la evaluación.");
      return;
    }

    const actividades = Number(actividadesInteres);
    const cobertura = Number(coberturaTemario);
    const carga = Number(cargaTrabajo);

    if (
      !Number.isFinite(actividades) ||
      !Number.isFinite(cobertura) ||
      !Number.isInteger(carga)
    ) {
      setError("Verifica los valores numéricos ingresados.");
      return;
    }

    const payload: EvaluationPayload = {
      profesor_id: professorId,
      materia_id: Number(materiaId),
      semestre_id: Number(semestreId),
      actividades_interes: actividades,
      cobertura_temario: cobertura,
      carga_trabajo_tareas: carga,
      trato_cordial_empatia: tratoCordial === "true",
      dominio_temas: dominioTemas === "true",
    };

    try {
      setLoading(true);
      await onSubmit(payload);
      setSuccess("La evaluación se envió correctamente.");
    } catch {
      setError("No fue posible registrar la evaluación.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="evaluation-form" onSubmit={handleSubmit}>
      <div className="evaluation-form-header">
        <span>REGISTRO DE EVALUACIÓN</span>
        <h2>Evaluación docente</h2>
        <p>
          Completa los datos de la asignatura y registra tu evaluación.
        </p>
      </div>

      <div className="evaluation-form-fields">
        <div className="evaluation-field">
          <label htmlFor="materia">Asignatura</label>
          <select
            id="materia"
            value={materiaId}
            onChange={(e) => setMateriaId(e.target.value)}
            required
          >
            <option value="">Selecciona una asignatura</option>
            {materias.map((materia) => (
              <option key={materia.id} value={materia.id}>
                {materia.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="evaluation-field">
          <label htmlFor="semestre">Semestre cursado</label>
          <select
            id="semestre"
            value={semestreId}
            onChange={(e) => setSemestreId(e.target.value)}
            required
          >
            <option value="">Selecciona un semestre</option>
            {semestres.map((semestre) => (
              <option key={semestre.id} value={semestre.id}>
                {semestre.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="evaluation-field">
          <label htmlFor="actividades">
            Actividades de interés
          </label>
          <input
            id="actividades"
            type="number"
            step="0.01"
            value={actividadesInteres}
            onChange={(e) => setActividadesInteres(e.target.value)}
            required
          />
        </div>

        <div className="evaluation-field">
          <label htmlFor="cobertura">
            Cobertura del temario
          </label>
          <input
            id="cobertura"
            type="number"
            step="0.01"
            value={coberturaTemario}
            onChange={(e) => setCoberturaTemario(e.target.value)}
            required
          />
        </div>

        <div className="evaluation-field">
          <label htmlFor="carga">
            Carga de trabajo y tareas
          </label>
          <input
            id="carga"
            type="number"
            step="1"
            value={cargaTrabajo}
            onChange={(e) => setCargaTrabajo(e.target.value)}
            required
          />
        </div>

        <div className="evaluation-field">
          <label htmlFor="trato">
            Trato cordial y empatía
          </label>
          <select
            id="trato"
            value={tratoCordial}
            onChange={(e) => setTratoCordial(e.target.value)}
            required
          >
            <option value="">Selecciona una respuesta</option>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </select>
        </div>

        <div className="evaluation-field">
          <label htmlFor="dominio">
            Dominio de los temas
          </label>
          <select
            id="dominio"
            value={dominioTemas}
            onChange={(e) => setDominioTemas(e.target.value)}
            required
          >
            <option value="">Selecciona una respuesta</option>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="evaluation-message error">{error}</p>
      )}

      {success && (
        <p className="evaluation-message success">{success}</p>
      )}

      <div className="evaluation-form-footer">
        <button
          type="submit"
          disabled={loading || !materias.length || !semestres.length}
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="evaluation-spinner" />
              Enviando...
            </>
          ) : (
            <>
              <Send size={17} />
              Enviar evaluación
            </>
          )}
        </button>
      </div>
    </form>
  );
}


"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";

import Sidebar from "../../componentes/sidebar/sidebar";


import "./evaluar.css";
import EvaluationForm, { EvaluationOption, EvaluationPayload } from "@/app/componentes/profesores/evaluacion";

export default function EvaluarProfesorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const professorId = Number(searchParams.get("profesorId"));

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Estos catálogos deben obtenerse del backend.
  // No se inventan asignaturas ni semestres.
  const [materias] = useState<EvaluationOption[]>([]);
  const [semestres] = useState<EvaluationOption[]>([]);

  const handleEvaluation = async (data: EvaluationPayload) => {
    // Aquí se conectará el servicio real de evaluaciones.
    // El backend debe generar hash_alumno_materia
    // y administrar es_anomalia.

    console.log("Payload de evaluación:", data);

    throw new Error(
      "Conecta aquí el servicio POST de evaluaciones docentes."
    );
  };

  if (!Number.isInteger(professorId) || professorId <= 0) {
    return (
      <main className="evaluation-page-error">
        <h2>Profesor no válido</h2>
        <button onClick={() => router.push("/profesores")}>
          Volver al catálogo
        </button>
      </main>
    );
  }

  return (
    <div className="evaluation-page-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="evaluation-page-main">
        <button
          className="evaluation-back-button"
          onClick={() => router.push(`/profesores/${professorId}`)}
        >
          <ArrowLeft size={18} />
          Volver al perfil
        </button>

        <EvaluationForm
          professorId={professorId}
          materias={materias}
          semestres={semestres}
          onSubmit={handleEvaluation}
        />
      </main>
    </div>
  );
}

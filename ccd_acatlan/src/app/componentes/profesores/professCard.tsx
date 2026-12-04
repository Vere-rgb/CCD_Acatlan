
import { ArrowUpRight, GraduationCap } from "lucide-react";
import Link from "next/link";

import { Professor } from "./profesortype";
import ProfessorMetrics from "./profesoresMetricas";


interface ProfessorCardProps {
  professor: Professor;
}

export default function ProfessorCard({
  professor,
}: ProfessorCardProps) {
  return (
    <article className="professor-card">
      <div className="professor-card-header">
        <div className="professor-avatar">
          <GraduationCap size={25} />
        </div>

        <div className="professor-card-title">
          <h3>{professor.nombre_completo}</h3>

          <span>
            {professor.activo ? "Profesor activo" : "Inactivo"}
          </span>
        </div>
      </div>

      <div className="professor-subjects">
        {professor.asignaturas.map((subject) => (
          <span key={subject}>{subject}</span>
        ))}
      </div>

      <div className="professor-evaluation-count">
        <span>Evaluaciones registradas</span>
        <strong>{professor.metricas.total_evaluaciones}</strong>
      </div>

      {!professor.metricas.tiene_historial_suficiente && (
        <div className="professor-insufficient-data">
          Aún no cuenta con historial suficiente para una
          valoración representativa.
        </div>
      )}

      <ProfessorMetrics
        metrics={professor.metricas}
        compact
      />

      <div className="professor-card-footer">
        <Link href={`/profesores/${professor.id}`}>
          Consultar perfil
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}

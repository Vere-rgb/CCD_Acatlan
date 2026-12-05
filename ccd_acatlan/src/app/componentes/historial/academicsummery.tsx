import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  GraduationCap,
  BookOpen,
} from "lucide-react";

interface Props {
  approved: number;
  notApproved: number;
  pending: number;
  credits: number;
  totalRecords: number;
  totalPeriods: number;
}

export default function AcademicSummary({
  approved,
  notApproved,
  pending,
  credits,
  totalRecords,
  totalPeriods,
}: Props) {
  const cards = [
    {
      title: "Materias aprobadas",
      value: approved,
      description: "Asignaturas acreditadas",
      icon: CheckCircle2,
      color: "success",
    },
    {
      title: "No aprobadas",
      value: notApproved,
      description: "Asignaturas no acreditadas",
      icon: CircleAlert,
      color: "danger",
    },
    {
      title: "Pendientes",
      value: pending,
      description: "Sin resultado registrado",
      icon: Clock3,
      color: "warning",
    },
    {
      title: "Créditos obtenidos",
      value: credits,
      description: "De materias aprobadas",
      icon: GraduationCap,
      color: "primary",
    },
  ] as const;

  return (
    <section className="academic-summary">
      <div className="academic-summary-heading">
        <div>
          <h2>Resumen académico</h2>
          <p>Estado general de tu historial registrado.</p>
        </div>

        <div className="academic-summary-total">
          <BookOpen size={18} />
          <span>{totalRecords} asignaturas</span>
        </div>
      </div>

      <div className="academic-summary-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              className="academic-summary-card"
              key={card.title}
            >
              <div className="academic-summary-card-top">
                <div
                  className={`academic-summary-icon ${card.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <span className="academic-summary-value">
                {card.value}
              </span>

              <h3>{card.title}</h3>

              <p>{card.description}</p>
            </article>
          );
        })}
      </div>

      <div className="academic-summary-bottom">
        <div>
          <span>Asignaturas registradas</span>
          <strong>{totalRecords}</strong>
        </div>

        <div>
          <span>Periodos con registros</span>
          <strong>{totalPeriods}</strong>
        </div>
      </div>
    </section>
  );
}
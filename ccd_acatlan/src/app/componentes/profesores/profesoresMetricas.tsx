
import {
  BookOpen,
  Brain,
  HeartHandshake,
  Lightbulb,
  ClipboardList,
} from "lucide-react";

import type { ProfessorMetrics as Metrics } from "./profesortype";

interface ProfessorMetricsProps {
  metrics: Metrics;
  compact?: boolean;
}

const metricConfig = [
  {
    key: "prom_actividades_interes",
    label: "Actividades de interés",
    icon: Lightbulb,
    format: "average",
  },
  {
    key: "prom_cobertura_temario",
    label: "Cobertura del temario",
    icon: BookOpen,
    format: "average",
  },
  {
    key: "prom_carga_tareas",
    label: "Carga de trabajo",
    icon: ClipboardList,
    format: "average",
  },
  {
    key: "pct_trato_cordial",
    label: "Trato cordial y empatía",
    icon: HeartHandshake,
    format: "percentage",
  },
  {
    key: "pct_dominio_temas",
    label: "Dominio de los temas",
    icon: Brain,
    format: "percentage",
  },
] as const;

export default function ProfessorMetrics({
  metrics,
  compact = false,
}: ProfessorMetricsProps) {
  return (
    <div className={`professor-metrics ${compact ? "compact" : ""}`}>
      {metricConfig.map((metric) => {
        const Icon = metric.icon;
        const value = metrics[metric.key];

        const formattedValue =
          value === null
            ? "Sin datos"
            : metric.format === "percentage"
              ? `${Number(value).toFixed(1)}%`
              : Number(value).toFixed(2);

        return (
          <div className="metric-item" key={metric.key}>
            <div className="metric-icon">
              <Icon size={17} />
            </div>

            <div className="metric-information">
              <span className="metric-label">
                {metric.label}
              </span>

              <strong className="metric-value">
                {formattedValue}
              </strong>
            </div>
          </div>
        );
      })}
    </div>
  );
}


export interface ProfessorMetrics {
  total_evaluaciones: number;
  tiene_historial_suficiente: boolean;
  prom_actividades_interes: number | null;
  prom_cobertura_temario: number | null;
  prom_carga_tareas: number | null;
  pct_trato_cordial: number | null;
  pct_dominio_temas: number | null;
}

export interface Professor {
  id: number;
  nombre_completo: string;
  activo: boolean;
  asignaturas: string[];
  metricas: ProfessorMetrics;
}

export type ProfessorSort =
  | "evaluaciones"
  | "actividades"
  | "cobertura"
  | "trato"
  | "dominio";

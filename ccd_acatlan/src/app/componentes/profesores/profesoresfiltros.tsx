
"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { ProfessorSort } from "./profesortype";


interface ProfessorFiltersProps {
  search: string;
  subject: string;
  sort: ProfessorSort;
  subjects: string[];
  onSearchChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onSortChange: (value: ProfessorSort) => void;
}

export default function ProfessorFilters({
  search,
  subject,
  sort,
  subjects,
  onSearchChange,
  onSubjectChange,
  onSortChange,
}: ProfessorFiltersProps) {
  return (
    <section className="professor-filters">
      <div className="professor-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Buscar profesor..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="professor-filter-control">
        <SlidersHorizontal size={17} />

        <select
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
        >
          <option value="">Todas las asignaturas</option>

          {subjects.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="professor-filter-control">
        <select
          value={sort}
          onChange={(e) =>
            onSortChange(e.target.value as ProfessorSort)
          }
        >
          <option value="evaluaciones">Más evaluaciones</option>
          <option value="actividades">Actividades de interés</option>
          <option value="cobertura">Cobertura del temario</option>
          <option value="trato">Trato cordial</option>
          <option value="dominio">Dominio de temas</option>
        </select>
      </div>
    </section>
  );
}

import { Search, Filter, X } from "lucide-react";

interface Props {
  search: string;
  selectedPeriod: string;
  selectedStatus: string;
  periods: string[];
  onSearchChange: (value: string) => void;
  onPeriodChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

export default function HistoryFilters({
  search,
  selectedPeriod,
  selectedStatus,
  periods,
  onSearchChange,
  onPeriodChange,
  onStatusChange,
}: Props) {
  const clearFilters = () => {
    onSearchChange("");
    onPeriodChange("TODOS");
    onStatusChange("TODOS");
  };

  const hasFilters =
    search !== "" ||
    selectedPeriod !== "TODOS" ||
    selectedStatus !== "TODOS";

  return (
    <div className="history-filters">
      <div className="history-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Buscar asignatura o clave..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
        />

        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Limpiar búsqueda"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="history-filter-selects">
        <div className="history-select-wrapper">
          <Filter size={16} />

          <select
            value={selectedPeriod}
            onChange={(event) =>
              onPeriodChange(event.target.value)
            }
            aria-label="Filtrar por periodo"
          >
            <option value="TODOS">Todos los periodos</option>

            {periods.map((period) => (
              <option key={period} value={period}>
                {period}
              </option>
            ))}
          </select>
        </div>

        <div className="history-select-wrapper">
          <select
            value={selectedStatus}
            onChange={(event) =>
              onStatusChange(event.target.value)
            }
            aria-label="Filtrar por estatus"
          >
            <option value="TODOS">Todos los estados</option>
            <option value="APROBADA">Aprobadas</option>
            <option value="NO_APROBADA">No aprobadas</option>
            <option value="PENDIENTE">Pendientes</option>
          </select>
        </div>

        {hasFilters && (
          <button
            className="history-clear-filters"
            type="button"
            onClick={clearFilters}
          >
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
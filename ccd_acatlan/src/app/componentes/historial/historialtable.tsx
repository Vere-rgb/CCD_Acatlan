import { HistoryRecord } from "@/app/historial/page";
import {
  Pencil,
  Trash2,
  BookOpen,
  MoreHorizontal,
} from "lucide-react";



interface Props {
  records: HistoryRecord[];
  onEdit: (record: HistoryRecord) => void;
  onDelete: (id: number) => void;
}

function StatusBadge({
  status,
}: {
  status: HistoryRecord["estatus"];
}) {
  const labels = {
    APROBADA: "Aprobada",
    NO_APROBADA: "No aprobada",
    PENDIENTE: "Pendiente",
  };

  return (
    <span className={`history-status ${status.toLowerCase()}`}>
      <span className="history-status-dot" />
      {labels[status]}
    </span>
  );
}

export default function HistoryTable({
  records,
  onEdit,
  onDelete,
}: Props) {
  const groupedRecords = records.reduce<
    Record<string, HistoryRecord[]>
  >((groups, record) => {
    if (!groups[record.periodo]) {
      groups[record.periodo] = [];
    }

    groups[record.periodo].push(record);

    return groups;
  }, {});

  const groupedPeriods = Object.keys(groupedRecords).sort(
    (a, b) => b.localeCompare(a)
  );

  if (records.length === 0) {
    return (
      <div className="history-empty">
        <div className="history-empty-icon">
          <BookOpen size={30} />
        </div>

        <h3>No se encontraron asignaturas</h3>

        <p>
          No hay registros que coincidan con los filtros
          seleccionados.
        </p>
      </div>
    );
  }

  return (
    <div className="history-table-container">
      {groupedPeriods.map((period) => (
        <section className="history-period-group" key={period}>
          <div className="history-period-heading">
            <div className="history-period-title">
              <div className="history-period-icon">
                <BookOpen size={17} />
              </div>

              <div>
                <h3>{period}</h3>
                <span>
                  {groupedRecords[period].length} asignaturas
                </span>
              </div>
            </div>
          </div>

          <div className="history-table-scroll">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Asignatura</th>
                  <th>Clave</th>
                  <th>Créditos</th>
                  <th>Estado</th>
                  <th>Recursamiento</th>
                  <th className="history-actions-heading">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody>
                {groupedRecords[period].map((record) => (
                  <tr key={record.id}>
                    <td>
                      <div className="history-subject-name">
                        {record.nombreAsignatura}
                      </div>
                    </td>

                    <td>
                      <span className="history-subject-key">
                        {record.claveAsignatura}
                      </span>
                    </td>

                    <td>
                      <span className="history-credit">
                        {record.creditos}
                      </span>
                    </td>

                    <td>
                      <StatusBadge status={record.estatus} />
                    </td>

                    <td>
                      {record.esRecursamiento ? (
                        <span className="history-recursion yes">
                          Sí
                        </span>
                      ) : (
                        <span className="history-recursion">
                          No
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="history-row-actions">
                        <button
                          type="button"
                          title="Editar registro"
                          aria-label="Editar registro"
                          onClick={() => onEdit(record)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Eliminar registro"
                          aria-label="Eliminar registro"
                          className="delete"
                          onClick={() => onDelete(record.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
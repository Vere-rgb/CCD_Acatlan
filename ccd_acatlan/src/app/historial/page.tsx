"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  GraduationCap,
  Download,
  
} from "lucide-react";



import "./historial.css";
import HistoryDrawer from "../componentes/historial/historialdrawer";
import HistoryFilters from "../componentes/historial/historialfiltros";
import HistoryTable from "../componentes/historial/historialtable";
import AcademicSummary from "../componentes/historial/academicsummery";
import Sidebar from "../componentes/sidebar/sidebar";

export type HistoryStatus =
  | "APROBADA"
  | "NO_APROBADA"
  | "PENDIENTE";

export interface HistoryRecord {
  id: number;
  claveAsignatura: string;
  nombreAsignatura: string;
  creditos: number;
  semestreId: number;
  periodo: string;
  estatus: HistoryStatus;
  esRecursamiento: boolean;
}

const initialRecords: HistoryRecord[] = [
  {
    id: 1,
    claveAsignatura: "1106",
    nombreAsignatura: "Álgebra Superior",
    creditos: 12,
    semestreId: 1,
    periodo: "2024-1",
    estatus: "APROBADA",
    esRecursamiento: false,
  },
  {
    id: 2,
    claveAsignatura: "1107",
    nombreAsignatura: "Cálculo I",
    creditos: 12,
    semestreId: 1,
    periodo: "2024-1",
    estatus: "APROBADA",
    esRecursamiento: false,
  },
  {
    id: 3,
    claveAsignatura: "1206",
    nombreAsignatura: "Álgebra Lineal",
    creditos: 12,
    semestreId: 2,
    periodo: "2024-2",
    estatus: "APROBADA",
    esRecursamiento: false,
  },
  {
    id: 4,
    claveAsignatura: "1207",
    nombreAsignatura: "Cálculo II",
    creditos: 12,
    semestreId: 2,
    periodo: "2025-2",
    estatus: "APROBADA",
    esRecursamiento: false,
  },
  {
    id: 5,
    claveAsignatura: "1411",
    nombreAsignatura: "Cálculo IV",
    creditos: 12,
    semestreId: 4,
    periodo: "2025-2",
    estatus: "NO_APROBADA",
    esRecursamiento: false,
  },
  {
    id: 6,
    claveAsignatura: "1514",
    nombreAsignatura: "Optimización I",
    creditos: 12,
    semestreId: 5,
    periodo: "2026-2",
    estatus: "PENDIENTE",
    esRecursamiento: false,
  },
  {
    id: 7,
    claveAsignatura: "1607",
    nombreAsignatura: "Desarrollo Web",
    creditos: 6,
    semestreId: 6,
    periodo: "2026-2",
    estatus: "APROBADA",
    esRecursamiento: false,
  },
  {
    id: 8,
    claveAsignatura: "1608",
    nombreAsignatura: "Ecuaciones Diferenciales II",
    creditos: 8,
    semestreId: 6,
    periodo: "2026-2",
    estatus: "NO_APROBADA",
    esRecursamiento: false,
  },
];

export default function AcademicHistoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [records, setRecords] =
    useState<HistoryRecord[]>(initialRecords);

  const [selectedPeriod, setSelectedPeriod] =
    useState("TODOS");

  const [selectedStatus, setSelectedStatus] =
    useState("TODOS");

  const [search, setSearch] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [editingRecord, setEditingRecord] =
    useState<HistoryRecord | null>(null);

  const periods = useMemo(() => {
    return [...new Set(records.map((record) => record.periodo))]
      .sort((a, b) => b.localeCompare(a));
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesPeriod =
        selectedPeriod === "TODOS" ||
        record.periodo === selectedPeriod;

      const matchesStatus =
        selectedStatus === "TODOS" ||
        record.estatus === selectedStatus;

      const normalizedSearch = search.toLowerCase();

      const matchesSearch =
        record.nombreAsignatura
          .toLowerCase()
          .includes(normalizedSearch) ||
        record.claveAsignatura
          .toLowerCase()
          .includes(normalizedSearch);

      return matchesPeriod && matchesStatus && matchesSearch;
    });
  }, [records, selectedPeriod, selectedStatus, search]);

  const approvedCount = records.filter(
    (record) => record.estatus === "APROBADA"
  ).length;

  const notApprovedCount = records.filter(
    (record) => record.estatus === "NO_APROBADA"
  ).length;

  const pendingCount = records.filter(
    (record) => record.estatus === "PENDIENTE"
  ).length;

  const earnedCredits = records
    .filter((record) => record.estatus === "APROBADA")
    .reduce((total, record) => total + record.creditos, 0);

  const openNewRecord = () => {
    setEditingRecord(null);
    setDrawerOpen(true);
  };

  const openEditRecord = (record: HistoryRecord) => {
    setEditingRecord(record);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingRecord(null);
  };

  const saveRecord = (
    recordData: Omit<HistoryRecord, "id">
  ) => {
    if (editingRecord) {
      setRecords((previous) =>
        previous.map((record) =>
          record.id === editingRecord.id
            ? { ...recordData, id: editingRecord.id }
            : record
        )
      );
    } else {
      const newRecord: HistoryRecord = {
        ...recordData,
        id: Date.now(),
      };

      setRecords((previous) => [
        newRecord,
        ...previous,
      ]);
    }

    closeDrawer();
  };

  const deleteRecord = (id: number) => {
    const confirmed = window.confirm(
      "¿Deseas eliminar este registro del historial?"
    );

    if (!confirmed) return;

    setRecords((previous) =>
      previous.filter((record) => record.id !== id)
    );
  };

  return (
    <div className="history-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="history-main">
        <header className="history-header">
          <div className="history-header-left">
            <button
              className="history-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
            >
              <BookOpen size={21} />
            </button>

            <div>
              <span className="history-breadcrumb">
                Dashboard / Historial académico
              </span>

              <h1>Historial académico</h1>
            </div>
          </div>

          <div className="history-header-actions">
            <button
              className="history-secondary-button"
              type="button"
              onClick={() => window.print()}
            >
              <Download size={17} />
              <span>Imprimir historial</span>
            </button>

            <button
              className="history-primary-button"
              onClick={openNewRecord}
            >
              <Plus size={18} />
              Registrar materia
            </button>
          </div>
        </header>

        <section className="history-welcome">
          <div className="history-welcome-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>Tu trayectoria académica</h2>
            <p>
              Consulta y administra las asignaturas que has
              cursado durante tu carrera.
            </p>
          </div>
        </section>

        <AcademicSummary
          approved={approvedCount}
          notApproved={notApprovedCount}
          pending={pendingCount}
          credits={earnedCredits}
          totalRecords={records.length}
          totalPeriods={periods.length}
        />

        <section className="history-content">
          <div className="history-section-heading">
            <div>
              <h2>Asignaturas registradas</h2>
              <p>
                Consulta tus materias y su estado académico.
              </p>
            </div>

            <span className="history-record-count">
              {filteredRecords.length} registros
            </span>
          </div>

          <HistoryFilters
            search={search}
            selectedPeriod={selectedPeriod}
            selectedStatus={selectedStatus}
            periods={periods}
            onSearchChange={setSearch}
            onPeriodChange={setSelectedPeriod}
            onStatusChange={setSelectedStatus}
          />

          <HistoryTable
            records={filteredRecords}
            onEdit={openEditRecord}
            onDelete={deleteRecord}
          />
        </section>

        <footer className="history-footer">
          <span>CCD Acatlán</span>
          <span>Gestión de trayectoria académica</span>
        </footer>
      </main>

      <HistoryDrawer
        open={drawerOpen}
        record={editingRecord}
        onClose={closeDrawer}
        onSave={saveRecord}
      />
    </div>
  );
}
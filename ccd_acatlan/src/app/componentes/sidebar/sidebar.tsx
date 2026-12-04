
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Bookmark,
  GraduationCap,
  Users,
  Network,
  Settings,
  LogOut,
  X,
  BookOpen,
} from "lucide-react";

import "./sidebar.css";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  {
    title: "Panel principal",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Generar horarios",
    href: "/horarios",
    icon: CalendarDays,
  },
  {
    title: "Mis horarios favoritos",
    href: "/favs",
    icon: Bookmark,
  },
  {
    title: "Historial académico",
    href: "/historial",
    icon: GraduationCap,
  },
  {
    title: "Profesores",
    href: "/profesores",
    icon: Users,
  },
  
];

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    // Aquí se integrará posteriormente el cierre de sesión del backend.
    router.push("/loginPage");
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? "visible" : ""}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <Link href="/dashboard" className="sidebar-brand">
            <div className="brand-icon">
              <BookOpen size={23} />
            </div>

            <div className="brand-text">
              <span>CCD</span>
              <small>ACATLÁN</small>
            </div>
          </Link>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-content">
          <span className="sidebar-section-title">
            ESPACIO ACADÉMICO
          </span>

          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`sidebar-link ${
                    active ? "active" : ""
                  }`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <span className="sidebar-section-title">
            CUENTA
          </span>

          <button
            className="sidebar-link logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} strokeWidth={1.8} />
            <span>Cerrar sesión</span>
          </button>

          <div className="sidebar-footer">
          
          </div>
        </div>
      </aside>
    </>
  );
}

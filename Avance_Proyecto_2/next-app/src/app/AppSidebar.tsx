"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./auth/AuthContext";

const navigation = [
  { path: "/", label: "Dashboard", icon: "⌂" },
  { path: "/clientes", label: "Clientes", icon: "♙" },
  { path: "/vehiculos", label: "Vehículos", icon: "▤" },
  { path: "/cotizaciones", label: "Cotizaciones", icon: "▣" },
  { path: "/ordenes", label: "Órdenes", icon: "➜" },
  { path: "/reportes", label: "Reportes", icon: "▦", adminOnly: true },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { tieneRol } = useAuth();
  const visibleNavigation = navigation.filter(
    (item) => !item.adminOnly || tieneRol("Administrador"),
  );

  return (
    <aside
      aria-label="Navegación principal"
      className={`app-sidebar${collapsed ? " sidebar-collapsed" : ""}`}
    >
      <button
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
        className="app-sidebar-toggle"
        onClick={() => setCollapsed((value) => !value)}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>
      <Link aria-label="NexoCargo, ir al dashboard" className="app-brand" href="/">
        <span>
          <span className="app-brand-name">NexoCargo</span>
          <span className="app-brand-caption">GESTIÓN LOGÍSTICA</span>
        </span>
      </Link>
      <nav aria-label="Módulos">
        {visibleNavigation.map(({ path, label, icon }) => {
          const active =
            path === "/"
              ? pathname === path
              : pathname === path || pathname.startsWith(`${path}/`);

          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`app-nav-link${active ? " active" : ""}`}
              data-icono={icon}
              href={path}
              key={path}
              title={collapsed ? label : undefined}
            >
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <p className="app-sidebar-note">Plataforma de operaciones</p>
    </aside>
  );
}

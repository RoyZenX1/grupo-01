"use client";

import { usePathname } from "next/navigation";

type AppTopbarProps = {
  nombre: string;
  rol: string;
  onLogout: () => void;
};

const pageNames: Record<string, string> = {
  "/": "Dashboard",
  "/clientes": "Clientes",
  "/vehiculos": "Vehículos",
  "/cotizaciones": "Cotizaciones",
  "/ordenes": "Órdenes",
  "/reportes": "Reportes",
};

export function AppTopbar({ nombre, rol, onLogout }: AppTopbarProps) {
  const pathname = usePathname();
  const pageName =
    pageNames[pathname] ??
    Object.entries(pageNames).find(
      ([path]) => path !== "/" && pathname.startsWith(`${path}/`),
    )?.[1] ??
    "Página no encontrada";

  return (
    <header className="app-topbar">
      <nav aria-label="Ubicación actual" className="app-breadcrumb">
        <span>NexoCargo</span>
        <span aria-hidden="true">/</span>
        <strong>{pageName}</strong>
      </nav>
      <div className="app-topbar-context">
        <span aria-hidden="true" className="app-topbar-avatar">
          {nombre.charAt(0).toUpperCase()}
        </span>
        <div className="app-topbar-user">
          <span className="app-topbar-title">{nombre}</span>
          <span className="app-topbar-label">{rol}</span>
        </div>
        <button className="app-logout" onClick={onLogout} type="button">
          Salir
        </button>
      </div>
    </header>
  );
}

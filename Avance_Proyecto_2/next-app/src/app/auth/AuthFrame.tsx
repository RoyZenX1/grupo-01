"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
import { AppSidebar } from "../AppSidebar";
import { AppTopbar } from "../AppTopbar";

export function AuthFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { usuario, cargando, logout, tieneRol } = useAuth();
  const isLoginPage = pathname === "/login";
  const accesoRestringido = pathname === "/reportes" && !tieneRol("Administrador");

  function cerrarSesion() {
    logout();
    router.replace("/login");
  }

  useEffect(() => {
    if (cargando) return;
    if (isLoginPage && usuario) {
      router.replace("/");
    } else if (!isLoginPage && !usuario) {
      router.replace("/login");
    }
  }, [cargando, isLoginPage, router, usuario]);

  if (cargando && isLoginPage) return <>{children}</>;

  if (cargando || (isLoginPage && usuario) || (!isLoginPage && !usuario)) {
    return (
      <main className="auth-loading" role="status">
        Verificando sesión…
      </main>
    );
  }

  if (isLoginPage) return <>{children}</>;

  return (
    <div className="app-shell">
      <a className="app-skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <AppSidebar />
      <div className="app-main">
        <AppTopbar
          nombre={usuario?.nombre ?? "NexoCargo"}
          onLogout={cerrarSesion}
          rol={usuario?.rol ?? ""}
        />
        <div className="app-content" id="contenido" tabIndex={-1}>
          {accesoRestringido ? (
            <main className="page-shell">
              <section className="placeholder-card" role="alert">
                <p className="page-eyebrow">ACCESO RESTRINGIDO</p>
                <h1>Se requiere el rol Administrador</h1>
                <p>Inicia sesión con la cuenta de administrador para ver reportes.</p>
              </section>
            </main>
          ) : (
            children
          )}
        </div>
        <footer className="app-footer">
          NexoCargo | Sistema de gestión logística | Avance 3
        </footer>
      </div>
    </div>
  );
}

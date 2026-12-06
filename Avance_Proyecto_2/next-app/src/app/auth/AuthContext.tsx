"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { iniciarSesion } from "./actions";
import type { RolUsuario, Usuario } from "@/lib/usuario";

const SESSION_KEY = "nexocargo.sesion";
const SESSION_EVENT = "nexocargo:session-change";
const SERVER_SNAPSHOT = "__session-loading__";

type AuthContextValue = {
  usuario: Usuario | null;
  cargando: boolean;
  login: (email: string, password: string) => Promise<Usuario>;
  logout: () => void;
  tieneRol: (...roles: RolUsuario[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function obtenerSnapshot(): string | null {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  return window.localStorage.getItem(SESSION_KEY);
}

function suscribirse(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SESSION_EVENT, callback);
  };
}

function parsearSesion(stored: string | null): Usuario | null {
  if (!stored || stored === SERVER_SNAPSHOT) return null;

  try {
    const session: unknown = JSON.parse(stored);
    if (
      typeof session === "object" &&
      session !== null &&
      "id" in session &&
      typeof session.id === "string" &&
      "nombre" in session &&
      typeof session.nombre === "string" &&
      "email" in session &&
      typeof session.email === "string" &&
      "rol" in session &&
      (session.rol === "Administrador" || session.rol === "Operador")
    ) {
      return {
        id: session.id,
        nombre: session.nombre,
        email: session.email,
        rol: session.rol,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    suscribirse,
    obtenerSnapshot,
    () => SERVER_SNAPSHOT,
  );
  const usuario = parsearSesion(snapshot);
  const cargando = snapshot === SERVER_SNAPSHOT;

  const login = useCallback(async (email: string, password: string) => {
    const session = await iniciarSesion(email, password);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(SESSION_EVENT));
    return session;
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event(SESSION_EVENT));
  }, []);

  const tieneRol = useCallback(
    (...roles: RolUsuario[]) => usuario !== null && roles.includes(usuario.rol),
    [usuario],
  );

  const value = useMemo(
    () => ({ usuario, cargando, login, logout, tieneRol }),
    [usuario, cargando, login, logout, tieneRol],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>.");
  }
  return context;
}

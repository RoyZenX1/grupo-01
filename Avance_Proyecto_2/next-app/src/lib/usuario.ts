export type RolUsuario = "Administrador" | "Operador";

export type Usuario = {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
};

export function esUsuario(value: unknown): value is Usuario {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.nombre === "string" &&
    typeof record.email === "string" &&
    (record.rol === "Administrador" || record.rol === "Operador")
  );
}

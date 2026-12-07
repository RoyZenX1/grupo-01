export const TIPOS_VEHICULO = [
  "Camión",
  "Furgón",
  "Camioneta",
  "Tráiler",
] as const;

export const ESTADOS_VEHICULO = [
  "Disponible",
  "Ocupado",
  "Mantenimiento",
  "Reservado",
] as const;

export type EstadoVehiculo = (typeof ESTADOS_VEHICULO)[number];
export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number];

export type Vehiculo = {
  id: string;
  codigo: string;
  placa: string;
  modelo?: string;
  tipo: TipoVehiculo;
  capacidad: number;
  estado: EstadoVehiculo;
};

export function esVehiculo(value: unknown): value is Vehiculo {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.codigo === "string" &&
    /^VEH-\d{3,}$/.test(record.codigo) &&
    typeof record.placa === "string" &&
    /^[A-Z]{3}-\d{3}$/.test(record.placa) &&
    (record.modelo === undefined || typeof record.modelo === "string") &&
    TIPOS_VEHICULO.some((tipo) => tipo === record.tipo) &&
    typeof record.capacidad === "number" &&
    Number.isFinite(record.capacidad) &&
    record.capacidad > 0 &&
    ESTADOS_VEHICULO.some((estado) => estado === record.estado)
  );
}

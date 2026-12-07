
export const ESTADOS_ORDEN = [
  "Pendiente",
  "Programada",
  "En ruta",
  "Completada",
  "Cancelada",
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

export type HistorialOrden = {
  estado: EstadoOrden;
  fecha: string;
};

export type Orden = {
  id: string;
  codigo: string;
  cotizacionId: string;
  vehiculoId: string;
  origen: string;
  destino: string;
  distancia: number;
  peso: number;
  tarifa: number;
  estado: EstadoOrden;
  historial?: HistorialOrden[];
};

export function esOrden(value: unknown): value is Orden {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "string" &&
    typeof record.codigo === "string" &&
    typeof record.cotizacionId === "string" &&
    typeof record.vehiculoId === "string" &&
    typeof record.origen === "string" &&
    typeof record.destino === "string" &&
    typeof record.distancia === "number" &&
    Number.isFinite(record.distancia) &&
    typeof record.peso === "number" &&
    Number.isFinite(record.peso) &&
    typeof record.tarifa === "number" &&
    Number.isFinite(record.tarifa) &&
    ESTADOS_ORDEN.some((estado) => estado === record.estado) &&
    (record.historial === undefined ||
      (Array.isArray(record.historial) &&
        record.historial.every(
          (entrada) =>
            entrada !== null &&
            typeof entrada === "object" &&
            typeof entrada.estado === "string" &&
            ESTADOS_ORDEN.some((estado) => estado === entrada.estado) &&
            typeof entrada.fecha === "string",
        )))
  );
}

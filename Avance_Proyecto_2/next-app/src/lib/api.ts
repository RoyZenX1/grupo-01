

import {
  esVehiculo,
  type EstadoVehiculo,
  type Vehiculo,
} from "@/lib/vehiculo";
import { esUsuario, type Usuario } from "@/lib/usuario";

const apiBaseUrl = (
  process.env.API_URL ?? "http://127.0.0.1:3001/api"
).replace(/\/+$/, "");

export type CotizacionParaOrden = {
  id: string;
  codigo: string;
  origen: string;
  destino: string;
  distancia: number;
  peso: number;
  tarifa: number;
  estado: string;
};

async function errorMessage(response: Response): Promise<string> {
  const body = await response.text();

  if (!body) {
    return `La API respondió con el estado ${response.status}.`;
  }

  try {
    const payload: unknown = JSON.parse(body);

    if (
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
    ) {
      return payload.message;
    }
  } catch {
    return body;
  }

  return body;
}

// GET /api/vehiculos
export async function listarVehiculos(): Promise<Vehiculo[]> {
  const response = await fetch(`${apiBaseUrl}/vehiculos`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!Array.isArray(payload) || !payload.every(esVehiculo)) {
    throw new Error("La API devolvió una lista de vehículos inválida.");
  }

  return payload;
}

// PATCH /api/vehiculos/:id
export async function actualizarEstadoVehiculo(
  id: string,
  estado: EstadoVehiculo,
): Promise<Vehiculo> {
  const response = await fetch(
    `${apiBaseUrl}/vehiculos/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!esVehiculo(payload)) {
    throw new Error("La API devolvió un vehículo inválido.");
  }

  return payload;
}

// POST /api/auth/login
export async function autenticarUsuario(
  email: string,
  password: string,
): Promise<Usuario> {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!esUsuario(payload)) {
    throw new Error("La API devolvió un usuario inválido.");
  }

  return payload;
}

// GET /api/cotizaciones
export async function listarCotizacionesAprobadas(): Promise<
  CotizacionParaOrden[]
> {
  const response = await fetch(`${apiBaseUrl}/cotizaciones`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!Array.isArray(payload)) {
    throw new Error("La API devolvió una lista de cotizaciones inválida.");
  }

  return payload
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" &&
        item !== null &&
        !Array.isArray(item),
    )
    .filter(
      (item) =>
        item.estado === "Aprobada" &&
        (typeof item.id === "string" ||
          typeof item.id === "number") &&
        typeof item.origen === "string" &&
        typeof item.destino === "string" &&
        typeof item.distancia === "number" &&
        typeof item.peso === "number" &&
        (typeof item.total === "number" ||
          typeof item.tarifa === "number"),
    )
    .map((item) => ({
      id: String(item.id),
      codigo:
        typeof item.codigo === "string"
          ? item.codigo
          : String(item.id),
      origen: item.origen as string,
      destino: item.destino as string,
      distancia: item.distancia as number,
      peso: item.peso as number,
      tarifa:
        typeof item.total === "number"
          ? item.total
          : (item.tarifa as number),
      estado: "Aprobada",
    }));
}


"use server";

import {
  esOrden,
  type Orden,
  type EstadoOrden,
} from "@/lib/orden";

const apiBaseUrl = (
  process.env.API_URL ?? "http://127.0.0.1:3001/api"
).replace(/\/+$/, "");

export type OrdenNueva = Omit<Orden, "id" | "historial">;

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

// GET /api/ordenes
export async function listarOrdenes(): Promise<Orden[]> {
  const response = await fetch(`${apiBaseUrl}/ordenes`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!Array.isArray(payload) || !payload.every(esOrden)) {
    throw new Error("La API devolvió una lista de órdenes inválida.");
  }

  return payload;
}

// POST /api/ordenes
export async function crearOrden(
  datos: OrdenNueva,
): Promise<Orden> {
  const response = await fetch(`${apiBaseUrl}/ordenes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!esOrden(payload)) {
    throw new Error("La API devolvió una orden inválida.");
  }

  return payload;
}

// PATCH /api/ordenes/:id
export async function cambiarEstadoOrden(
  id: string,
  estado: EstadoOrden,
): Promise<Orden> {
  const response = await fetch(
    `${apiBaseUrl}/ordenes/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ estado }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const payload: unknown = await response.json();

  if (!esOrden(payload)) {
    throw new Error("La API devolvió una orden inválida.");
  }

  return payload;
}

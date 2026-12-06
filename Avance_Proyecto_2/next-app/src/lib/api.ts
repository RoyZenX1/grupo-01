import {
  esVehiculo,
  type EstadoVehiculo,
  type Vehiculo,
} from "@/lib/vehiculo";
import { esUsuario, type Usuario } from "@/lib/usuario";

const apiBaseUrl = (process.env.API_URL ?? "http://127.0.0.1:3001/api").replace(
  /\/+$/,
  "",
);

async function errorMessage(response: Response): Promise<string> {
  const body = await response.text();
  if (!body) return `La API respondió con el estado ${response.status}.`;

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

"use server";

import { actualizarEstadoVehiculo } from "@/lib/api";
import {
  ESTADOS_VEHICULO,
  type EstadoVehiculo,
} from "@/lib/vehiculo";

export async function cambiarEstado(
  id: string,
  estado: EstadoVehiculo,
) {
  if (!id.trim() || !ESTADOS_VEHICULO.includes(estado)) {
    throw new Error("El vehículo o el estado seleccionado no es válido.");
  }
  return actualizarEstadoVehiculo(id, estado);
}

/**
 * @param {import("./vehiculo").Vehiculo[]} vehiculos
 * @param {{ busqueda?: string, estado?: string, tipo?: string }} filtros
 */
export function filtrarVehiculos(vehiculos, filtros) {
  const texto = (filtros.busqueda ?? "").trim().toLocaleLowerCase("es-PE");

  return vehiculos.filter((vehiculo) => {
    const coincideBusqueda =
      !texto ||
      [vehiculo.codigo, vehiculo.placa, vehiculo.modelo ?? ""].some((campo) =>
        campo.toLocaleLowerCase("es-PE").includes(texto),
      );
    const coincideEstado = !filtros.estado || vehiculo.estado === filtros.estado;
    const coincideTipo = !filtros.tipo || vehiculo.tipo === filtros.tipo;

    return coincideBusqueda && coincideEstado && coincideTipo;
  });
}

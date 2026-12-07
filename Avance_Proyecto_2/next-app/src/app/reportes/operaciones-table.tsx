
"use client";

import { useMemo, useState } from "react";
import styles from "./reportes.module.css";

type Registro = Record<string, unknown>;

function obtenerTexto(
  registro: Registro,
  campos: string[],
  alternativo = "",
): string {
  for (const campo of campos) {
    const valor = registro[campo];

    if (
      (typeof valor === "string" || typeof valor === "number") &&
      String(valor).trim() !== ""
    ) {
      return String(valor);
    }
  }

  return alternativo;
}

export function OperacionesTable({
  ordenes,
  cotizaciones,
  clientes,
  vehiculos,
}: {
  ordenes: Registro[];
  cotizaciones: Registro[];
  clientes: Registro[];
  vehiculos: Registro[];
}) {
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("Todos");

  const estados = useMemo(
    () =>
      Array.from(
        new Set(
          ordenes.map((orden) =>
            obtenerTexto(orden, ["estado"], "Sin estado"),
          ),
        ),
      ).sort(),
    [ordenes],
  );

  const operaciones = useMemo(() => {
    return ordenes.map((orden) => {
      const cotizacion = cotizaciones.find(
        (item) =>
          String(item.id) === String(orden.cotizacionId),
      );

      const vehiculo = vehiculos.find(
        (item) =>
          String(item.id) === String(orden.vehiculoId),
      );

      const clienteId = obtenerTexto(
        cotizacion ?? {},
        ["clienteId"],
      );

      const cliente = clientes.find(
        (item) => String(item.id) === clienteId,
      );

      const nombreCliente = obtenerTexto(
        cliente ?? {},
        ["nombre", "nombreCompleto", "razonSocial", "empresa", "name"],
        obtenerTexto(
          cotizacion ?? {},
          ["clienteNombre", "cliente", "nombreCliente"],
          "Sin cliente",
        ),
      );

      return {
        id: String(orden.id),
        codigo: obtenerTexto(
          orden,
          ["codigo"],
          String(orden.id),
        ),
        cliente: nombreCliente,
        origen: obtenerTexto(orden, ["origen"], "Sin origen"),
        destino: obtenerTexto(orden, ["destino"], "Sin destino"),
        cotizacion: obtenerTexto(
          cotizacion ?? {},
          ["codigo"],
          "Sin cotización",
        ),
        vehiculo: obtenerTexto(
          vehiculo ?? {},
          ["codigo", "placa"],
          "Sin vehículo",
        ),
        estado: obtenerTexto(orden, ["estado"], "Sin estado"),
        tarifa: obtenerTexto(
          orden,
          ["tarifa"],
          "No disponible",
        ),
      };
    });
  }, [ordenes, cotizaciones, clientes, vehiculos]);

  const operacionesFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return operaciones.filter((operacion) => {
      const coincideBusqueda = [
        operacion.codigo,
        operacion.cliente,
        operacion.origen,
        operacion.destino,
        operacion.cotizacion,
        operacion.vehiculo,
      ].some((valor) => valor.toLowerCase().includes(termino));

      const coincideEstado =
        estadoFiltro === "Todos" ||
        operacion.estado === estadoFiltro;

      return coincideBusqueda && coincideEstado;
    });
  }, [operaciones, busqueda, estadoFiltro]);

  return (
    <section className={styles.seccionDetalle}>
      <header className={styles.encabezadoGraficos}>
        <h2>Detalle de operaciones</h2>
        <p>
          Relación de órdenes, clientes, cotizaciones y vehículos.
        </p>
      </header>

      <div className={styles.filtrosTabla}>
        <label className={styles.busqueda}>
          <span>Buscar operación</span>
          <input
            type="search"
            placeholder="Código, cliente, origen o destino..."
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
          />
        </label>

        <label className={styles.filtroEstado}>
          <span>Filtrar por estado</span>
          <select
            value={estadoFiltro}
            onChange={(event) => setEstadoFiltro(event.target.value)}
          >
            <option value="Todos">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className={styles.resultadosTabla}>
        Mostrando {operacionesFiltradas.length} de {ordenes.length} operaciones
      </p>

      <div className={styles.tablaContenedor}>
        <table className={styles.tabla}>
          <thead>
            <tr>
              <th>Orden</th>
              <th>Cliente</th>
              <th>Ruta</th>
              <th>Cotización</th>
              <th>Vehículo</th>
              <th>Estado</th>
              <th>Tarifa</th>
            </tr>
          </thead>

          <tbody>
            {operacionesFiltradas.map((operacion) => (
              <tr key={operacion.id}>
                <td>
                  <strong>{operacion.codigo}</strong>
                </td>
                <td>{operacion.cliente}</td>
                <td>
                  {operacion.origen} → {operacion.destino}
                </td>
                <td>{operacion.cotizacion}</td>
                <td>{operacion.vehiculo}</td>
                <td>{operacion.estado}</td>
                <td>
                  {operacion.tarifa === "No disponible"
                    ? operacion.tarifa
                    : `S/ ${operacion.tarifa}`}
                </td>
              </tr>
            ))}

            {operacionesFiltradas.length === 0 && (
              <tr>
                <td colSpan={7} className={styles.sinDatos}>
                  No se encontraron operaciones con esos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

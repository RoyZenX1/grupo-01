"use client";

import { useMemo, useState } from "react";
import { filtrarVehiculos } from "@/lib/vehiculos-filter.mjs";
import {
  ESTADOS_VEHICULO,
  TIPOS_VEHICULO,
  type EstadoVehiculo,
  type TipoVehiculo,
  type Vehiculo,
} from "@/lib/vehiculo";
import { cambiarEstado } from "./actions";
import styles from "./vehiculos.module.css";

export function VehiculosExplorer({
  vehiculos,
}: {
  vehiculos: Vehiculo[];
}) {
  const [listaVehiculos, setListaVehiculos] = useState(vehiculos);
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoVehiculo | "">("");
  const [tipoFiltro, setTipoFiltro] = useState<TipoVehiculo | "">("");
  const [vehiculoActualizando, setVehiculoActualizando] = useState<string | null>(
    null,
  );
  const [errorCambio, setErrorCambio] = useState<string | null>(null);
  const vehiculosFiltrados = useMemo(
    () =>
      filtrarVehiculos(listaVehiculos, {
        busqueda,
        estado: estadoFiltro,
        tipo: tipoFiltro,
      }),
    [listaVehiculos, busqueda, estadoFiltro, tipoFiltro],
  );
  const disponibles = listaVehiculos.filter(
    (vehiculo) => vehiculo.estado === "Disponible",
  ).length;
  const numerosDeCodigo = listaVehiculos
    .map(({ codigo }) => /^VEH-(\d+)$/.exec(codigo))
    .filter((match): match is RegExpExecArray => match !== null)
    .map((match) => Number(match[1]));
  const siguienteCodigo =
    "VEH-" +
    String((numerosDeCodigo.length ? Math.max(...numerosDeCodigo) : 0) + 1).padStart(
      3,
      "0",
    );

  async function actualizarEstado(id: string, estado: EstadoVehiculo) {
    setVehiculoActualizando(id);
    setErrorCambio(null);

    try {
      const actualizado = await cambiarEstado(id, estado);
      setListaVehiculos((actuales) =>
        actuales.map((vehiculo) =>
          vehiculo.id === actualizado.id ? actualizado : vehiculo,
        ),
      );
    } catch (error) {
      setErrorCambio(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el estado del vehículo.",
      );
    } finally {
      setVehiculoActualizando(null);
    }
  }

  function limpiarFiltros() {
    setBusqueda("");
    setEstadoFiltro("");
    setTipoFiltro("");
  }

  return (
    <>
      <section className="vehiculos-summary" aria-label="Resumen de vehículos">
        <article className="summary-card">
          <h2>Total de vehículos</h2>
          <p>{listaVehiculos.length}</p>
        </article>
        <article className="summary-card">
          <h2>Disponibles</h2>
          <p>{disponibles}</p>
        </article>
        <article className="summary-card">
          <h2>Siguiente código</h2>
          <p>{siguienteCodigo}</p>
        </article>
      </section>

      <section className={styles.panel} aria-labelledby="fleet-title">
        <div className={styles.panelHeading}>
          <div>
            <h2 id="fleet-title">Buscar y filtrar vehículos</h2>
            <p>Filtra por código, placa, modelo, tipo y estado.</p>
          </div>
        </div>

        <div className={styles.filters}>
          <label className={styles.search}>
            <span className={styles.filterLabel}>Buscar</span>
            <input
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Código, placa o modelo"
            />
          </label>
          <label className={styles.filterControl}>
            <span className={styles.filterLabel}>Tipo</span>
            <select
              value={tipoFiltro}
              onChange={(event) =>
                setTipoFiltro(
                  tipoFromValue(event.target.value) ?? "",
                )
              }
            >
              <option value="">Todos los tipos</option>
              {TIPOS_VEHICULO.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.filterControl}>
            <span className={styles.filterLabel}>Estado</span>
            <select
              value={estadoFiltro}
              onChange={(event) =>
                setEstadoFiltro(
                  estadoFromValue(event.target.value) ?? "",
                )
              }
            >
              <option value="">Todos los estados</option>
              {ESTADOS_VEHICULO.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </label>
          <button
            className={styles.clearButton}
            disabled={!busqueda && !estadoFiltro && !tipoFiltro}
            onClick={limpiarFiltros}
            type="button"
          >
            Limpiar
          </button>
        </div>

        {errorCambio && (
          <p className={styles.error} role="alert">
            {errorCambio}
          </p>
        )}

        <div className={styles.resultsLine} aria-live="polite">
          Mostrando {vehiculosFiltrados.length} de {listaVehiculos.length} vehículos
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Placa</th>
                <th scope="col">Modelo</th>
                <th scope="col">Tipo</th>
                <th scope="col">Capacidad</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {vehiculosFiltrados.map((vehiculo) => (
                <tr key={vehiculo.id}>
                  <th className={styles.code} scope="row">
                    {vehiculo.codigo}
                  </th>
                  <td>{vehiculo.placa}</td>
                  <td>{vehiculo.modelo || "—"}</td>
                  <td>{vehiculo.tipo}</td>
                  <td>{vehiculo.capacidad} t</td>
                  <td>
                    <label
                      className={styles.visuallyHidden}
                      htmlFor={`estado-${vehiculo.id}`}
                    >
                      Cambiar estado del vehículo {vehiculo.codigo}
                    </label>
                    <select
                      className={`${styles.statusSelect} ${styles[estadoClass(vehiculo.estado)]}`}
                      disabled={vehiculoActualizando !== null}
                      id={`estado-${vehiculo.id}`}
                      onChange={(event) => {
                        const estado = estadoFromValue(event.target.value);
                        if (estado) void actualizarEstado(vehiculo.id, estado);
                      }}
                      value={vehiculo.estado}
                    >
                      {ESTADOS_VEHICULO.map((estado) => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>
                    {vehiculoActualizando === vehiculo.id && (
                      <span className={styles.visuallyHidden} role="status">
                        Actualizando estado…
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {vehiculosFiltrados.length === 0 && (
                <tr>
                  <td className={styles.empty} colSpan={6}>
                    {listaVehiculos.length > 0
                      ? "Ningún vehículo coincide con la búsqueda y los filtros."
                      : "No hay vehículos registrados."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function estadoClass(estado: Vehiculo["estado"]) {
  switch (estado) {
    case "Disponible":
      return "available";
    case "Ocupado":
      return "occupied";
    case "Mantenimiento":
      return "maintenance";
    case "Reservado":
      return "reserved";
  }
}

function estadoFromValue(value: string): EstadoVehiculo | undefined {
  return ESTADOS_VEHICULO.find((estado) => estado === value);
}

function tipoFromValue(value: string): TipoVehiculo | undefined {
  return TIPOS_VEHICULO.find((tipo) => tipo === value);
}


"use client";

import { useState } from "react";
import {
  ESTADOS_ORDEN,
  type EstadoOrden,
  type Orden,
} from "@/lib/orden";
import type { Vehiculo } from "@/lib/vehiculo";
import type { CotizacionParaOrden } from "@/lib/api";
import {
  cambiarEstadoOrden,
  crearOrden,
} from "./ordenes-actions";
import styles from "./ordenes.module.css";

const clasesEstado: Record<EstadoOrden, string> = {
  Pendiente: styles.pending,
  Programada: styles.programmed,
  "En ruta": styles.inRoute,
  Completada: styles.completed,
  Cancelada: styles.cancelled,
};

export function OrdenesExplorer({
  ordenes,
  vehiculos,
  cotizaciones,
}: {
  ordenes: Orden[];
  vehiculos: Vehiculo[];
  cotizaciones: CotizacionParaOrden[];
}) {
  const [listaOrdenes, setListaOrdenes] = useState(ordenes);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [listaVehiculos] = useState(vehiculos);
  const [actualizando, setActualizando] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("Todos");

  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [distancia, setDistancia] = useState("");
  const [peso, setPeso] = useState("");
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState("");
  const [cotizacionSeleccionada, setCotizacionSeleccionada] = useState("");

  const vehiculosDisponibles = listaVehiculos.filter(
    (vehiculo) => vehiculo.estado === "Disponible",
  );

  // PATCH /api/ordenes/:id
  async function actualizarEstado(id: string, estado: EstadoOrden) {
    setActualizando(id);
    setError(null);

    try {
      const actualizado = await cambiarEstadoOrden(id, estado);

      setListaOrdenes((actuales) =>
        actuales.map((orden) =>
          orden.id === actualizado.id ? actualizado : orden,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la orden.",
      );
    } finally {
      setActualizando(null);
    }
  }

  function generarCodigoOrden(): string {
    const numeros = listaOrdenes
      .map((orden) => {
        const coincidencia = orden.codigo.match(/^ORD(\d+)$/);
        return coincidencia ? Number(coincidencia[1]) : 0;
      });

    const siguiente = Math.max(0, ...numeros) + 1;

    return `ORD${String(siguiente).padStart(3, "0")}`;
  }

  function limpiarFormulario() {
    setOrigen("");
    setDestino("");
    setDistancia("");
    setPeso("");
    setVehiculoSeleccionado("");
    setCotizacionSeleccionada("");
  }

  // POST /api/ordenes
  async function registrarOrden() {
    setError(null);

    const cotizacion = cotizaciones.find(
      (item) => item.id === cotizacionSeleccionada,
    );

    if (!cotizacion) {
      setError("Selecciona una cotización aprobada.");
      return;
    }

    if (!vehiculoSeleccionado) {
      setError("Selecciona un vehículo disponible.");
      return;
    }

    if (!origen.trim() || !destino.trim()) {
      setError("Completa el origen y el destino.");
      return;
    }

    const distanciaNumero = Number(distancia);
    const pesoNumero = Number(peso);

    if (
      distancia.trim() === "" ||
      peso.trim() === "" ||
      !Number.isFinite(distanciaNumero) ||
      !Number.isFinite(pesoNumero) ||
      distanciaNumero < 0 ||
      pesoNumero < 0
    ) {
      setError("Ingresa una distancia y un peso válidos.");
      return;
    }

    setGuardando(true);

    try {
      const nuevaOrden = await crearOrden({
        codigo: generarCodigoOrden(),
        cotizacionId: cotizacion.id,
        vehiculoId: vehiculoSeleccionado,
        origen: origen.trim(),
        destino: destino.trim(),
        distancia: distanciaNumero,
        peso: pesoNumero,
        tarifa: cotizacion.tarifa,
        estado: "Pendiente",
      });

      setListaOrdenes((actuales) => [
        ...actuales,
        nuevaOrden,
      ]);

      limpiarFormulario();
      setModalAbierto(false);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo registrar la orden.",
      );
    } finally {
      setGuardando(false);
    }
  }

  const totalOrdenes = listaOrdenes.length;

  const completadas = listaOrdenes.filter(
    (orden) => orden.estado === "Completada",
  ).length;

  const enCurso = listaOrdenes.filter(
    (orden) => orden.estado === "En ruta",
  ).length;

  const ordenesFiltradas = listaOrdenes.filter((orden) => {
    const termino = busqueda.trim().toLowerCase();

    const coincideBusqueda =
      orden.codigo.toLowerCase().includes(termino) ||
      orden.origen.toLowerCase().includes(termino) ||
      orden.destino.toLowerCase().includes(termino);

    const coincideEstado =
      estadoFiltro === "Todos" || orden.estado === estadoFiltro;

    return coincideBusqueda && coincideEstado;
  });

  return (
    <>
      <section className={styles.summary} aria-label="Resumen de órdenes">
        <article className={styles.summaryCard}>
          <h3>Total de órdenes</h3>
          <p>{totalOrdenes}</p>
        </article>

        <article className={styles.summaryCard}>
          <h3>Completadas</h3>
          <p>{completadas}</p>
        </article>

        <article className={styles.summaryCard}>
          <h3>En ruta</h3>
          <p>{enCurso}</p>
        </article>
      </section>

      <section className={styles.panel}>
        <header className={styles.panelHeading}>
          <div>
            <h2>Listado de órdenes</h2>
            <p>
              Consulta y administra las órdenes de transporte registradas.
            </p>
          </div>

          <button
            type="button"
            className={styles.newButton}
            onClick={() => {
              setError(null);
              setModalAbierto(true);
            }}
          >
            + Nueva orden
          </button>
        </header>

        {error && !modalAbierto && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.filters}>
          <label className={styles.search}>
            <span className={styles.filterLabel}>Buscar orden</span>
            <input
              type="search"
              placeholder="Código, origen o destino..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </label>

          <label className={styles.filterControl}>
            <span className={styles.filterLabel}>Filtrar por estado</span>
            <select
              value={estadoFiltro}
              onChange={(event) => setEstadoFiltro(event.target.value)}
            >
              <option value="Todos">Todos los estados</option>
              {ESTADOS_ORDEN.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className={styles.resultsLine}>
          Mostrando {ordenesFiltradas.length} de {totalOrdenes} órdenes
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Código</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Distancia</th>
                <th>Tarifa</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {ordenesFiltradas.map((orden) => (
                <tr key={orden.id}>
                  <td className={styles.code}>{orden.codigo}</td>
                  <td>{orden.origen}</td>
                  <td>{orden.destino}</td>
                  <td>{orden.distancia} km</td>
                  <td>S/ {orden.tarifa.toFixed(2)}</td>
                  <td>
                    <select
                      className={`${styles.statusSelect} ${clasesEstado[orden.estado]}`}
                      value={orden.estado}
                      disabled={actualizando !== null}
                      aria-label={`Estado de ${orden.codigo}`}
                      onChange={(event) =>
                        void actualizarEstado(
                          orden.id,
                          event.target.value as EstadoOrden,
                        )
                      }
                    >
                      {ESTADOS_ORDEN.map((estado) => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}

              {ordenesFiltradas.length === 0 && (
                <tr>
                  <td colSpan={6} className={styles.empty}>
                    No se encontraron órdenes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalAbierto && (
        <div className={styles.modalOverlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloNuevaOrden"
          >
            <header className={styles.modalHeading}>
              <div>
                <p className={styles.modalEyebrow}>NEXOCARGO</p>
                <h2 id="tituloNuevaOrden">Registrar nueva orden</h2>
                <p>
                  Completa la información del servicio de transporte.
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => {
                  setModalAbierto(false);
                  setError(null);
                }}
                aria-label="Cerrar formulario"
              >
                ×
              </button>
            </header>

            <div className={styles.modalBody}>
              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}

              <div className={styles.formSection}>
                <h3>Información de la ruta</h3>

                <div className={styles.formGrid}>
                  <label className={styles.formField}>
                    Origen
                    <input
                      type="text"
                      placeholder="Ciudad de origen"
                      value={origen}
                      onChange={(event) => setOrigen(event.target.value)}
                    />
                  </label>

                  <label className={styles.formField}>
                    Destino
                    <input
                      type="text"
                      placeholder="Ciudad de destino"
                      value={destino}
                      onChange={(event) => setDestino(event.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className={styles.formSection}>
                <h3>Datos del transporte</h3>

                <div className={styles.formGrid}>
                  <label className={styles.formField}>
                    Vehículo disponible
                    <select
                      value={vehiculoSeleccionado}
                      onChange={(event) =>
                        setVehiculoSeleccionado(event.target.value)
                      }
                    >
                      <option value="">Seleccionar vehículo</option>

                      {vehiculosDisponibles.map((vehiculo) => (
                        <option key={vehiculo.id} value={vehiculo.id}>
                          {vehiculo.codigo} - {vehiculo.placa} ({vehiculo.tipo})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={styles.formField}>
                    Distancia (km)
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="Ej. 120"
                      value={distancia}
                      onChange={(event) => setDistancia(event.target.value)}
                    />
                  </label>

                  <label className={styles.formField}>
                    Peso de carga (toneladas)
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="Ej. 5"
                      value={peso}
                      onChange={(event) => setPeso(event.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className={styles.formSection}>
                <h3>Información comercial</h3>

                <label className={styles.formField}>
                  Cotización aprobada
                  <select
                    value={cotizacionSeleccionada}
                    onChange={(event) => {
                      const id = event.target.value;
                      setCotizacionSeleccionada(id);

                      const cotizacion = cotizaciones.find(
                        (item) => item.id === id,
                      );

                      if (cotizacion) {
                        setOrigen(cotizacion.origen);
                        setDestino(cotizacion.destino);
                        setDistancia(String(cotizacion.distancia));
                        setPeso(String(cotizacion.peso));
                      } else {
                        setOrigen("");
                        setDestino("");
                        setDistancia("");
                        setPeso("");
                      }
                    }}
                  >
                    <option value="">Seleccionar cotización</option>

                    {cotizaciones.map((cotizacion) => (
                      <option key={cotizacion.id} value={cotizacion.id}>
                        {cotizacion.codigo} - {cotizacion.origen} a{" "}
                        {cotizacion.destino}
                      </option>
                    ))}
                  </select>
                </label>

                {cotizacionSeleccionada && (
                  <p className={styles.formNotice}>
                    Tarifa de la cotización: S/{" "}
                    {cotizaciones
                      .find((item) => item.id === cotizacionSeleccionada)
                      ?.tarifa.toFixed(2)}
                  </p>
                )}

                {cotizaciones.length === 0 && (
                  <p className={styles.formNotice}>
                    No hay cotizaciones aprobadas disponibles.
                  </p>
                )}
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => {
                  setModalAbierto(false);
                  setError(null);
                }}
                disabled={guardando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={styles.saveButton}
                onClick={() => void registrarOrden()}
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar orden"}
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}

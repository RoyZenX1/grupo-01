
import styles from "./reportes.module.css";
import { OperacionesTable } from "./operaciones-table";

type Registro = Record<string, unknown>;

type DatoGrafico = {
  nombre: string;
  cantidad: number;
};

const apiBaseUrl = (
  process.env.API_URL ?? "http://127.0.0.1:3001/api"
).replace(/\/+$/, "");

async function obtenerRegistros(recurso: string): Promise<Registro[]> {
  const response = await fetch(`${apiBaseUrl}/${recurso}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`No se pudieron cargar los datos de ${recurso}.`);
  }

  const datos: unknown = await response.json();

  if (!Array.isArray(datos)) {
    throw new Error(`La respuesta de ${recurso} no es válida.`);
  }

  return datos.filter(
    (dato): dato is Registro =>
      typeof dato === "object" &&
      dato !== null &&
      !Array.isArray(dato),
  );
}

function obtenerTexto(
  registro: Registro,
  campos: string[],
  valorAlternativo: string,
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

  return valorAlternativo;
}

function agruparPorCampo(
  registros: Registro[],
  campo: string,
): DatoGrafico[] {
  const cantidades: Record<string, number> = {};

  for (const registro of registros) {
    const nombre = obtenerTexto(registro, [campo], "Sin estado");
    cantidades[nombre] = (cantidades[nombre] ?? 0) + 1;
  }

  return Object.entries(cantidades)
    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad);
}

function agruparOrdenesPorCliente(
  ordenes: Registro[],
  cotizaciones: Registro[],
  clientes: Registro[],
): DatoGrafico[] {
  const nombresClientes = new Map<string, string>();
  const nombresCotizaciones = new Map<string, string>();

  for (const cliente of clientes) {
    const id = obtenerTexto(cliente, ["id"], "");

    if (id) {
      nombresClientes.set(
        id,
        obtenerTexto(
          cliente,
          ["nombre", "nombreCompleto", "razonSocial", "empresa", "name"],
          `Cliente ${id}`,
        ),
      );
    }
  }

  for (const cotizacion of cotizaciones) {
    const id = obtenerTexto(cotizacion, ["id"], "");

    if (!id) continue;

    const clienteId = obtenerTexto(cotizacion, ["clienteId"], "");
    const clienteDirecto = obtenerTexto(
      cotizacion,
      ["clienteNombre", "cliente", "nombreCliente"],
      "",
    );

    const nombre =
      clienteDirecto ||
      nombresClientes.get(clienteId) ||
      (clienteId ? `Cliente ${clienteId}` : "Sin cliente");

    nombresCotizaciones.set(id, nombre);
  }

  const cantidades: Record<string, number> = {};

  for (const orden of ordenes) {
    const cotizacionId = obtenerTexto(orden, ["cotizacionId"], "");
    const nombreCliente =
      nombresCotizaciones.get(cotizacionId) ?? "Sin cliente";

    cantidades[nombreCliente] = (cantidades[nombreCliente] ?? 0) + 1;
  }

  return Object.entries(cantidades)
    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 6);
}

function GraficoBarras({
  titulo,
  datos,
}: {
  titulo: string;
  datos: DatoGrafico[];
}) {
  const maximo = Math.max(...datos.map((dato) => dato.cantidad), 1);

  return (
    <section className={styles.grafico}>
      <h2>{titulo}</h2>

      {datos.length === 0 ? (
        <p className={styles.sinDatos}>No hay datos disponibles.</p>
      ) : (
        <div className={styles.listaBarras}>
          {datos.map((dato) => {
            const porcentaje = (dato.cantidad / maximo) * 100;

            return (
              <div className={styles.filaBarra} key={dato.nombre}>
                <div className={styles.datoBarra}>
                  <span>{dato.nombre}</span>
                  <strong>{dato.cantidad}</strong>
                </div>

                <div className={styles.fondoBarra}>
                  <div
                    className={styles.barra}
                    style={{ width: `${porcentaje}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default async function ReportesPage() {
  try {
    const [clientes, cotizaciones, vehiculos, ordenes] =
      await Promise.all([
        obtenerRegistros("clientes"),
        obtenerRegistros("cotizaciones"),
        obtenerRegistros("vehiculos"),
        obtenerRegistros("ordenes"),
      ]);

    const ordenesPorEstado = agruparPorCampo(ordenes, "estado");
    const cotizacionesPorEstado = agruparPorCampo(cotizaciones, "estado");
    const vehiculosPorEstado = agruparPorCampo(vehiculos, "estado");

    const ordenesPorCliente = agruparOrdenesPorCliente(
      ordenes,
      cotizaciones,
      clientes,
    );

    return (
      <main className="page-shell">
        <section className="placeholder-card">
          <p className="page-eyebrow">MÓDULO NEXOCARGO</p>
          <h1>Reportes</h1>
          <p>
            Consulta la información general de las operaciones de
            transporte.
          </p>
        </section>

        <section className={styles.resumen}>
          <article className={styles.tarjeta}>
            <h2>Clientes</h2>
            <p>{clientes.length}</p>
          </article>

          <article className={styles.tarjeta}>
            <h2>Cotizaciones</h2>
            <p>{cotizaciones.length}</p>
          </article>

          <article className={styles.tarjeta}>
            <h2>Vehículos</h2>
            <p>{vehiculos.length}</p>
          </article>

          <article className={styles.tarjeta}>
            <h2>Órdenes</h2>
            <p>{ordenes.length}</p>
          </article>
        </section>

        <section className={styles.seccionGraficos}>
          <header className={styles.encabezadoGraficos}>
            <h2>Estadísticas generales</h2>
            <p>Distribución de los registros de NexoCargo.</p>
          </header>

          <div className={styles.grillaGraficos}>
            <GraficoBarras
              titulo="Órdenes por estado"
              datos={ordenesPorEstado}
            />

            <GraficoBarras
              titulo="Cotizaciones por estado"
              datos={cotizacionesPorEstado}
            />

            <GraficoBarras
              titulo="Vehículos por estado"
              datos={vehiculosPorEstado}
            />

            <GraficoBarras
              titulo="Órdenes por cliente"
              datos={ordenesPorCliente}
            />
          </div>
        </section>

        <OperacionesTable
          ordenes={ordenes}
          cotizaciones={cotizaciones}
          clientes={clientes}
          vehiculos={vehiculos}
        />
      </main>
    );
  } catch (error) {
    return (
      <main className="page-shell">
        <section className="placeholder-card">
          <p className="page-eyebrow">MÓDULO NEXOCARGO</p>
          <h1>Reportes</h1>
          <p role="alert">
            {error instanceof Error
              ? error.message
              : "No se pudieron cargar los datos de los reportes."}
          </p>
        </section>
      </main>
    );
  }
}


import { listarOrdenes } from "./ordenes-actions";
import { OrdenesExplorer } from "./ordenes-explorer";
import {
  listarVehiculos,
  listarCotizacionesAprobadas,
} from "@/lib/api";

export default async function OrdenesPage() {
  try {
    const [ordenes, vehiculos, cotizaciones] = await Promise.all([
      listarOrdenes(),
      listarVehiculos(),
      listarCotizacionesAprobadas(),
    ]);

    return (
      <main className="page-shell">
        <section className="placeholder-card">
          <p className="page-eyebrow">MÓDULO NEXOCARGO</p>
          <h1>Órdenes</h1>
          <p>Consulta y administra las órdenes de transporte.</p>
        </section>

        <OrdenesExplorer
          ordenes={ordenes}
          vehiculos={vehiculos}
          cotizaciones={cotizaciones}
        />
      </main>
    );
  } catch (error) {
    return (
      <main className="page-shell">
        <section className="placeholder-card">
          <h1>Órdenes</h1>
          <p role="alert">
            {error instanceof Error
              ? error.message
              : "No se pudieron cargar las órdenes, vehículos o cotizaciones."}
          </p>
        </section>
      </main>
    );
  }
}

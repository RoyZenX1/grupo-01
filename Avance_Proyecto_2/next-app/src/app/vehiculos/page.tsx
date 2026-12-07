import { listarVehiculos } from "@/lib/api";
import { VehiculosExplorer } from "./VehiculosExplorer";

export default async function VehiculosPage() {
  const vehiculos = await listarVehiculos();

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div>
          <h1>Gestión de Vehículos</h1>
          <p>Registra y administra los vehículos disponibles.</p>
        </div>
        <span className="page-count">{vehiculos.length} vehículos</span>
      </div>
      <VehiculosExplorer vehiculos={vehiculos} />
    </main>
  );
}

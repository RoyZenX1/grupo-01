import Link from "next/link";
import styles from "./page.module.css";

const modulos = [
  {
    href: "/vehiculos",
    nombre: "Vehículos",
    descripcion: "Consulta la flota y busca por código, placa o estado.",
    estado: "Disponible",
  },
  {
    href: "/ordenes",
    nombre: "Órdenes",
    descripcion: "Espacio preparado para integrar el módulo de órdenes.",
    estado: "En preparación",
  },
  {
    href: "/reportes",
    nombre: "Reportes",
    descripcion: "Espacio preparado para integrar reportes de la API.",
    estado: "En preparación",
  },
];

export default function Home() {
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>NEXOCARGO · CLIENTE NEXT.JS</p>
        <h1>Operaciones de transporte, conectadas.</h1>
        <p className={styles.description}>
          Esta aplicación Next.js consume la misma API Express que React y los
          demás clientes de NexoCargo.
        </p>
        <Link className={styles.primaryLink} href="/vehiculos">
          Explorar vehículos
        </Link>
      </section>

      <section className={styles.modules} aria-labelledby="modules-title">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>MÓDULOS</p>
            <h2 id="modules-title">Acceso rápido</h2>
          </div>
          <span className={styles.apiBadge}>API Express · :3001</span>
        </div>

        <div className={styles.moduleGrid}>
          {modulos.map((modulo) => (
            <Link
              className={styles.moduleCard}
              href={modulo.href}
              key={modulo.href}
            >
              <span className={styles.moduleStatus}>{modulo.estado}</span>
              <h3>{modulo.nombre}</h3>
              <p>{modulo.descripcion}</p>
              <span className={styles.moduleAction}>Abrir módulo →</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

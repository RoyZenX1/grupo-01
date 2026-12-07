"use client";

export default function VehiculosError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell">
      <section className="error-card" role="alert">
        <p className="page-eyebrow">NO SE PUDO CARGAR LA FLOTA</p>
        <h1>Error de conexión con Express</h1>
        <p>{error.message}</p>
        <button className="retry-button" onClick={reset} type="button">
          Reintentar
        </button>
      </section>
    </main>
  );
}

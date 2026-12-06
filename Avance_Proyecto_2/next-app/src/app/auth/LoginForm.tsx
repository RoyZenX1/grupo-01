"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
import styles from "./login.module.css";

export function LoginForm() {
  const { usuario, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setEnviando(true);

    try {
      await login(email, password);
      router.replace("/");
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "No se pudo iniciar sesión.",
      );
    } finally {
      setEnviando(false);
    }
  }

  if (usuario) return null;

  return (
    <main className={styles.loginPage}>
      <section className={styles.loginCard} aria-labelledby="login-title">
        <div className={styles.brand}>
          <strong>NexoCargo</strong>
          <span>GESTIÓN LOGÍSTICA</span>
        </div>
        <h1 id="login-title">Iniciar sesión</h1>
        <p className={styles.intro}>
          Ingresa con una cuenta de demostración para continuar.
        </p>

        {error && (
          <div className={styles.error} role="alert">
            {error}
          </div>
        )}

        <form className={styles.form} onSubmit={enviar}>
          <label htmlFor="login-email">Correo electrónico</label>
          <input
            autoComplete="email"
            id="login-email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />

          <label htmlFor="login-password">Contraseña</label>
          <input
            autoComplete="current-password"
            id="login-password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />

          <button disabled={enviando} type="submit">
            {enviando ? "Verificando…" : "Ingresar"}
          </button>
        </form>

        <aside className={styles.demoAccounts} aria-label="Cuentas de demostración">
          <h2>Cuentas de demostración</h2>
          <p>
            <strong>Administrador:</strong> admin@nexocargo.pe / demo1234
          </p>
          <p>
            <strong>Operador:</strong> operador@nexocargo.pe / demo1234
          </p>
          <small>
            Autenticación académica de demostración; no utilizar contraseñas
            reales.
          </small>
        </aside>
      </section>
    </main>
  );
}

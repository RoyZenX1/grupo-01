"use server";

import { autenticarUsuario } from "@/lib/api";

export async function iniciarSesion(email: string, password: string) {
  if (!email.trim() || !password) {
    throw new Error("Ingresa tu correo electrónico y contraseña.");
  }
  return autenticarUsuario(email.trim(), password);
}

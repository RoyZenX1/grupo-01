import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./auth/AuthContext";
import { AuthFrame } from "./auth/AuthFrame";

export const metadata: Metadata = {
  title: "NexoCargo | Gestión logística",
  description: "Aplicación NexoCargo conectada a la API Express.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body suppressHydrationWarning>
        <AuthProvider>
          <AuthFrame>{children}</AuthFrame>
        </AuthProvider>
      </body>
    </html>
  );
}

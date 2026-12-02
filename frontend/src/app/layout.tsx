import type { Metadata } from "next";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import tokens from "@/styles/tokens.module.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wawa B2B · Panel de operaciones",
  description: "Planificación de turnos, rutas, conductores y vehículos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${tokens.themeRoot} bg-surface-canvas font-wawa-sans text-text-primary antialiased`}>
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}

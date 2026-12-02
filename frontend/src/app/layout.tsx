import type { Metadata } from "next";
import "mapbox-gl/dist/mapbox-gl.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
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
        <ToastProvider>
          <QueryProvider>{children}</QueryProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

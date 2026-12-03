import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AvisoConexion } from "@/components/AvisoConexion";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NubeAir | Boletos de avión",
  description: "Busca vuelos, compara horarios y precios, y compra tu boleto.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col"> <AvisoConexion /> {children}</body>
    </html>
  );
}
"use client";

import { useEnLinea } from "@/lib/useEnLinea";

export function AvisoConexion() {
  const enLinea = useEnLinea();

  if (enLinea) return null;

  return (
    <div
      role="alert"
      className="sticky top-0 z-50 bg-red-700 px-4 py-3 text-center text-sm font-semibold text-white"
    >
      Sin conexión a internet. Revisa tu red; las compras se pausan hasta que regrese.
    </div>
  );
}
"use client";

import { useActionState } from "react";
import { reactivarVueloAccion, type EstadoEdicion } from "@/app/admin/vuelos/[id]/actions";
import { useEnLinea } from "@/lib/useEnLinea";

export function BotonReactivarVuelo({ vueloId }: { vueloId: number }) {
  const [estado, accion, enviando] = useActionState<EstadoEdicion, FormData>(reactivarVueloAccion, null);
  const enLinea = useEnLinea();

  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!navigator.onLine) e.preventDefault();
      }}
      className="mt-4"
    >
      <input type="hidden" name="id" value={vueloId} />
      <button
        type="submit"
        disabled={enviando || !enLinea}
        className="h-11 rounded-xl bg-sky-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {!enLinea ? "Sin conexión" : enviando ? "Reactivando…" : "Reactivar vuelo"}
      </button>
      {estado?.error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-800">
          {estado.error}
        </p>
      )}
    </form>
  );
}
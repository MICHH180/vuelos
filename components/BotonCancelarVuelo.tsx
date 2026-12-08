"use client";

import { useActionState, useState } from "react";
import { cancelarVueloAccion, type EstadoEdicion } from "@/app/admin/vuelos/[id]/actions";
import { useEnLinea } from "@/lib/useEnLinea";

export function BotonCancelarVuelo({ vueloId }: { vueloId: number }) {
  const [estado, accion, enviando] = useActionState<EstadoEdicion, FormData>(cancelarVueloAccion, null);
  const [confirmando, setConfirmando] = useState(false);
  const enLinea = useEnLinea();

  if (!confirmando) {
    return (
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="mt-4 h-11 rounded-xl bg-white px-6 text-sm font-semibold text-red-800 ring-1 ring-red-300 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Cancelar este vuelo
      </button>
    );
  }

  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!navigator.onLine) e.preventDefault();
      }}
      className="mt-4"
    >
      <input type="hidden" name="id" value={vueloId} />
      <p className="text-sm font-semibold text-red-900">¿Seguro que quieres cancelar este vuelo?</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={enviando || !enLinea}
          className="h-11 rounded-xl bg-red-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {!enLinea ? "Sin conexión" : enviando ? "Cancelando…" : "Sí, cancelar vuelo"}
        </button>
        <button
          type="button"
          onClick={() => setConfirmando(false)}
          disabled={enviando}
          className="h-11 rounded-xl bg-white px-6 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          No, volver
        </button>
      </div>
      {estado?.error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-800">
          {estado.error}
        </p>
      )}
    </form>
  );
}
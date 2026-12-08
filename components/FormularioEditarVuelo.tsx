"use client";

import { useActionState } from "react";
import { editarVueloAccion, type EstadoEdicion } from "@/app/admin/vuelos/[id]/actions";
import type { VueloAdmin } from "@/lib/admin-vuelos";
import { useEnLinea } from "@/lib/useEnLinea";

const campo =
  "mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600";

export function FormularioEditarVuelo({ vuelo }: { vuelo: VueloAdmin }) {
  const [estado, accion, enviando] = useActionState<EstadoEdicion, FormData>(editarVueloAccion, null);
  const enLinea = useEnLinea();

  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!navigator.onLine) e.preventDefault();
      }}
      className="mt-8 space-y-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8"
    >
      <input type="hidden" name="id" value={vuelo.id} />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-slate-700">
          Precio por persona (MXN)
          <input
            name="precio"
            type="number"
            required
            min={100}
            max={100000}
            step={1}
            inputMode="numeric"
            defaultValue={vuelo.precio}
            className={campo}
          />
          <span className="mt-1 block text-xs font-normal text-slate-500">
            Solo afecta compras nuevas; los boletos ya vendidos no cambian.
          </span>
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          Lugares totales del avión
          <input
            name="asientos"
            type="number"
            required
            min={Math.max(1, vuelo.vendidos)}
            max={500}
            step={1}
            inputMode="numeric"
            defaultValue={vuelo.total}
            className={campo}
          />
          <span className="mt-1 block text-xs font-normal text-slate-500">
            Hay {vuelo.vendidos} vendidos. Si reduces, se quitan los últimos asientos (deben estar libres).
          </span>
        </label>
      </div>

      {estado?.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800 ring-1 ring-red-200">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando || !enLinea}
        className="h-12 w-full rounded-xl bg-sky-700 font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {!enLinea ? "Sin conexión" : enviando ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
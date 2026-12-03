"use client";

import { useActionState } from "react";
import { comprar, type EstadoCompra } from "@/app/comprar/actions";
import { useEnLinea } from "@/lib/useEnLinea";

export function FormularioCompra({ vueloId }: { vueloId: number }) {
    const [estado, accion, enviando] = useActionState<EstadoCompra, FormData>(comprar, null);
    const enLinea = useEnLinea();
  
    return (
      <form
        action={accion}
        onSubmit={(e) => {
          // Segunda protección: si se fue el internet justo al pulsar, no se envía nada.
          if (!navigator.onLine) e.preventDefault();
        }}
        className="space-y-5"
      >
        <input type="hidden" name="vueloId" value={vueloId} />
  
        <Campo etiqueta="Nombre completo" nombre="nombre" tipo="text" autoComplete="name" />
        <Campo etiqueta="Correo electrónico" nombre="correo" tipo="email" autoComplete="email" />
  
        {estado?.error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {estado.error}
          </p>
        )}
  
        <button
          type="submit"
          disabled={enviando || !enLinea}
          className="h-12 w-full rounded-xl bg-orange-700 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {!enLinea ? "Sin conexión" : enviando ? "Procesando compra…" : "Confirmar compra"}
        </button>
      </form>
    );
  }

function Campo({
  etiqueta,
  nombre,
  tipo,
  autoComplete,
}: {
  etiqueta: string;
  nombre: string;
  tipo: string;
  autoComplete: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-600">
      {etiqueta}
      <input
        name={nombre}
        type={tipo}
        required
        autoComplete={autoComplete}
        className="mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600"
      />
    </label>
  );
}
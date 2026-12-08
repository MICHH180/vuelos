"use client";

import { useActionState, useMemo, useState } from "react";
import { comprar, type EstadoCompra } from "@/app/comprar/actions";
import type { Asiento } from "@/lib/asientos";
import { useEnLinea } from "@/lib/useEnLinea";
import { MapaAsientos } from "./MapaAsientos";

export function FormularioCompra({ vueloId, asientos }: { vueloId: number; asientos: Asiento[] }) {
  // Cada intento de compra lleva una clave única. Si se cae el internet y la persona reintenta,
  // el servidor reconoce la clave y no vende dos veces.
  const [clave, setClave] = useState(() => crypto.randomUUID());
  const [estado, accion, enviando] = useActionState<EstadoCompra, FormData>(async (anterior, datos) => {
    try {
      return await comprar(anterior, datos);
    } catch {
      // La solicitud no llegó o la respuesta se perdió: no sabemos si la compra se guardó.
      return {
        error:
          "Se perdió la conexión mientras comprabas. Revisa tu internet y vuelve a presionar el botón: " +
          "si tu compra sí se registró, te llevaremos a tu boleto y no se cobrará doble.",
      };
    }
  }, null);
  const enLinea = useEnLinea();
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");

  // Si alguien nos ganó el asiento, se marca como ocupado y se quita tu selección.
  const ocupadoAhora = estado?.asientoOcupado;
  const lista = useMemo(
    () => asientos.map((a) => (a.codigo === ocupadoAhora ? { ...a, ocupado: true } : a)),
    [asientos, ocupadoAhora],
  );
  const elegido = seleccion && seleccion !== ocupadoAhora ? seleccion : null;

  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!navigator.onLine) e.preventDefault();
      }}
      className="space-y-8"
    >
      <input type="hidden" name="vueloId" value={vueloId} />
      <input type="hidden" name="asiento" value={elegido ?? ""} />
      <input type="hidden" name="clave" value={clave} />

      <section aria-labelledby="titulo-asiento">
        <h2 id="titulo-asiento" className="text-lg font-bold text-slate-900">
          1. Elige tu asiento
        </h2>
        <p className="mb-4 mt-1 text-sm text-slate-600" role="status">
          {elegido ? `Asiento elegido: ${elegido}` : "Toca un asiento libre en el mapa."}
        </p>
        <MapaAsientos
          asientos={lista}
          elegido={elegido}
          alElegir={(codigo) => {
            setSeleccion(codigo);
            setClave(crypto.randomUUID()); // otro asiento = otra compra
          }}
        />
      </section>

      <section aria-labelledby="titulo-datos" className="space-y-5">
        <h2 id="titulo-datos" className="text-lg font-bold text-slate-900">
          2. Datos del pasajero
        </h2>
        <Campo
          etiqueta="Nombre completo"
          nombre="nombre"
          tipo="text"
          autoComplete="name"
          valor={nombre}
          alCambiar={setNombre}
        />
        <Campo
          etiqueta="Correo electrónico"
          nombre="correo"
          tipo="email"
          autoComplete="email"
          valor={correo}
          alCambiar={setCorreo}
        />
      </section>

      {estado?.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800 ring-1 ring-red-200">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando || !enLinea || !elegido}
        className="h-12 w-full rounded-xl bg-orange-700 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {!enLinea
          ? "Sin conexión"
          : enviando
            ? "Procesando compra…"
            : elegido
              ? `Confirmar compra · asiento ${elegido}`
              : "Elige un asiento para continuar"}
      </button>
    </form>
  );
}

function Campo({
  etiqueta,
  nombre,
  tipo,
  autoComplete,
  valor,
  alCambiar,
}: {
  etiqueta: string;
  nombre: string;
  tipo: string;
  autoComplete: string;
  valor: string;
  alCambiar: (v: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {etiqueta}
      <input
        name={nombre}
        type={tipo}
        required
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        autoComplete={autoComplete}
        className="mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
      />
    </label>
  );
}
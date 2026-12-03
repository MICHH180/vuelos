"use client";

import { useActionState } from "react";
import { crearVueloAccion, type EstadoVuelo } from "@/app/admin/nuevo/actions";
import { CIUDADES } from "@/lib/ciudades";
import { useEnLinea } from "@/lib/useEnLinea";

const campo =
  "mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600";

export function FormularioVuelo({ hoy }: { hoy: string }) {
  const [estado, accion, enviando] = useActionState<EstadoVuelo, FormData>(crearVueloAccion, null);
  const enLinea = useEnLinea();

  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!navigator.onLine) e.preventDefault();
      }}
      className="mt-8 space-y-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Etiqueta texto="Origen">
          <select name="origen" required defaultValue="" className={campo}>
            <option value="" disabled>
              Elige una ciudad
            </option>
            {Object.entries(CIUDADES).map(([ciudad, codigo]) => (
              <option key={ciudad} value={ciudad}>
                {ciudad} ({codigo})
              </option>

            ))}
          </select>
        </Etiqueta>
        <Etiqueta texto="Destino">
          <select name="destino" required defaultValue="" className={campo}>
            <option value="" disabled>
              Elige una ciudad
            </option>
            {Object.entries(CIUDADES).map(([ciudad, codigo]) => (
              <option key={ciudad} value={ciudad}>
                {ciudad} ({codigo})
              </option>
            ))}
          </select>
        </Etiqueta>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Etiqueta texto="Fecha del vuelo">
          <input name="fecha" type="date" required min={hoy} className={campo} />
        </Etiqueta>
        <Etiqueta texto="Hora de salida">
          <input name="horaSalida" type="time" required className={campo} />
        </Etiqueta>
        <Etiqueta texto="Hora de llegada">
          <input name="horaLlegada" type="time" required className={campo} />
        </Etiqueta>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Etiqueta texto="Precio por persona (MXN)" ayuda="Número entero, sin signos. Ejemplo: 1450">
          <input name="precio" type="number" required min={100} max={100000} step={1} inputMode="numeric" className={campo} />

        </Etiqueta>
        <Etiqueta texto="Lugares disponibles" ayuda="Entre 1 y 500.">
          <input name="asientos" type="number" required min={1} max={500} step={1} inputMode="numeric" className={campo} />
        </Etiqueta>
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
        {!enLinea ? "Sin conexión" : enviando ? "Guardando…" : "Guardar vuelo"}
      </button>
    </form>
  );
}

function Etiqueta({ texto, ayuda, children }: { texto: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {texto}
      {children}
      {ayuda && <span className="mt-1 block text-xs font-normal text-slate-500">{ayuda}</span>}
    </label>
  );
}
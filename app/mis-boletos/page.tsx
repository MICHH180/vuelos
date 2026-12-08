import Link from "next/link";
import { Suspense } from "react";
import { CIUDADES, TEMAS } from "@/lib/ciudades";
import { exigirSesion } from "@/lib/sesion";
import { misBoletos } from "@/lib/vuelos";

export const metadata = { title: "Mis boletos | NubeAir" };

const dia = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function PaginaMisBoletos() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <Link href="/" className="inline-block py-2 text-sm font-medium text-sky-800 hover:underline">
        ← Volver a los vuelos
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Mis boletos</h1>
      <Suspense fallback={<p className="mt-8 text-slate-500">Cargando tus boletos…</p>}>
        <Lista />
      </Suspense>
    </main>
  );
}

async function Lista() {
  const sesion = await exigirSesion();
  const boletos = await misBoletos(sesion.user.id);

  if (boletos.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
        <p className="font-semibold text-slate-900">Todavía no tienes boletos</p>
        <p className="mt-1 text-slate-600">Los boletos que compres con tu sesión iniciada aparecerán aquí.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-sky-700 px-6 py-3 font-semibold text-white hover:bg-sky-800"
        >
          Buscar vuelos
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-8 space-y-4">
      {boletos.map((b) => (
        <li key={b.codigo}>
          <Link
            href={`/boleto/${b.codigo}`}
            className="group flex overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <div className={`flex w-24 shrink-0 flex-col items-center justify-center bg-linear-to-br p-3 text-white ${TEMAS[b.vuelo.destino].fondo}`}>
              <span className="text-2xl font-extrabold">{CIUDADES[b.vuelo.destino]}</span>
              <span className="text-xs text-white/90">Asiento {b.asiento ?? "—"}</span>
            </div>
            <div className="flex flex-1 flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <p className="font-bold text-slate-900">
                  {b.vuelo.origen} → {b.vuelo.destino}
                </p>
                <p className="text-sm text-slate-600">
                  {dia.format(new Date(b.vuelo.fecha))} · {b.vuelo.salida}
                </p>
                <p className="mt-1 text-xs text-slate-500">Pasajero: {b.nombre}</p>
              </div>
              <span className="text-sm font-semibold text-sky-800 group-hover:underline">Ver boleto →</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
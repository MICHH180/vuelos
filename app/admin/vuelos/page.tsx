import Link from "next/link";
import { Suspense } from "react";
import { vuelosAdmin } from "@/lib/admin-vuelos";
import { exigirAdmin } from "@/lib/sesion";

export const metadata = { title: "Gestionar vuelos | NubeAir" };

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const dia = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function GestionarVuelos() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10">
      <Link href="/admin" className="inline-block py-2 text-sm font-medium text-sky-800 hover:underline">
        ← Volver al panel
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gestionar vuelos</h1>
        <Link
          href="/admin/nuevo"
          className="rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          + Crear vuelo
        </Link>
      </div>
      <Suspense fallback={<p className="mt-8 text-slate-500">Cargando vuelos…</p>}>
        <Lista />
      </Suspense>
    </main>
  );
}

async function Lista() {
  await exigirAdmin();
  const vuelos = await vuelosAdmin();

  if (vuelos.length === 0) {
    return (
      <p className="mt-8 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
        Todavía no hay vuelos. Crea el primero con el botón de arriba.
      </p>
    );
  }

  return (
    <ul className="mt-8 space-y-3">
      {vuelos.map((v) => {
        const porcentaje = v.total > 0 ? Math.round((v.vendidos / v.total) * 100) : 0;
        return (
          <li key={v.id} className={`rounded-2xl bg-white p-5 ring-1 ring-slate-200 ${v.cancelado ? "opacity-70" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900">
                  {v.origen} → {v.destino}
                  {v.cancelado && (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">Cancelado</span>
                  )}
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  <span className="first-letter:uppercase inline-block">{dia.format(new Date(v.fecha))}</span> · Sale {v.salida} · Llega{" "}
                  {v.llegada}
                </p>
              </div>
              <p className="text-xl font-bold text-slate-900">{moneda.format(v.precio)}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-48 flex-1">
                <p className="text-sm text-slate-600">
                  <strong className="text-slate-900">{v.vendidos}</strong> vendidos de {v.total} · {v.asientos} libres
                </p>
                <div
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label="Lugares vendidos"
                  aria-valuenow={porcentaje}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-full bg-sky-600" style={{ width: `${porcentaje}%` }} />
                </div>
              </div>
              <Link
                href={`/admin/vuelos/${v.id}`}
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-sky-800 ring-1 ring-slate-300 transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {v.cancelado ? "Ver" : "Editar"}
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
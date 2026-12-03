import Link from "next/link";
import { CIUDADES, TEMAS, type Ciudad } from "@/lib/ciudades";

export function Destinos() {
  return (
    <section aria-labelledby="titulo-destinos" className="border-t border-slate-200 bg-white px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <h2 id="titulo-destinos" className="text-2xl font-bold tracking-tight text-slate-900">
          Destinos populares
        </h2>
        <p className="mt-1 text-slate-600">Toca uno para ver sus vuelos.</p>

        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {(Object.keys(CIUDADES) as Ciudad[]).map((ciudad) => (
            <li key={ciudad} className="max-md:last:col-span-2">
              <Link
                href={{ pathname: "/", query: { destino: ciudad } }}
                className={`group relative flex aspect-4/5 max-md:in-[li:last-child]:aspect-video flex-col justify-end overflow-hidden rounded-2xl bg-linear-to-br p-4 text-white transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${TEMAS[ciudad].fondo}`}
              >
                <span
                  aria-hidden
                  className="absolute -right-2 top-1 text-6xl font-black tracking-tighter text-white/20 transition-transform group-hover:scale-110"
                >
                  {CIUDADES[ciudad]}
                </span>
                <span className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/50 to-transparent" />
                <span className="relative text-lg font-bold leading-tight">{ciudad}</span>
                <span className="relative text-xs text-white/90">{TEMAS[ciudad].lema}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
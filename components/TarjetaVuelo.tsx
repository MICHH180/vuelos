import Link from "next/link";
import { CIUDADES, TEMAS } from "@/lib/ciudades";
import type { Vuelo } from "@/lib/vuelos";
import { IconoAvion } from "./Iconos";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const dia = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function duracion(salida: string, llegada: string): string {
  const [h1, m1] = salida.split(":").map(Number);
  const [h2, m2] = llegada.split(":").map(Number);
  let minutos = h2 * 60 + m2 - (h1 * 60 + m1);
  if (minutos < 0) minutos += 24 * 60;
  return `${Math.floor(minutos / 60)} h ${String(minutos % 60).padStart(2, "0")} min`;
}

export function TarjetaVuelo({ vuelo }: { vuelo: Vuelo }) {
  const agotado = vuelo.asientos === 0;
  const pocos = !agotado && vuelo.asientos <= 3;
  const tema = TEMAS[vuelo.destino];

  return (
    <article className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-900/10 md:flex">
      {/* Destino */}
      <div
        className={`relative flex items-end justify-between overflow-hidden bg-linear-to-br p-5 text-white md:w-52 md:flex-col md:items-start md:justify-between ${tema.fondo} ${agotado ? "grayscale" : ""}`}
      >
        <IconoAvion className="absolute -right-4 -top-4 size-28 rotate-45 text-white/15" />
        <p className="relative text-xs font-semibold uppercase tracking-widest text-white/85">Destino</p>
        <div className="relative text-right md:text-left">
          <p className="text-4xl font-extrabold tracking-tight">{CIUDADES[vuelo.destino]}</p>
          <p className="text-sm font-medium text-white/95">{vuelo.destino}</p>
        </div>
      </div>

      {/* Horarios */}
      <div className="flex flex-1 flex-col justify-center p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-600 first-letter:uppercase">
            <time dateTime={vuelo.fecha}>{dia.format(new Date(vuelo.fecha))}</time>
          </p>
          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">Directo</span>
        </div>

        <div className="mt-5 flex items-center gap-3 sm:gap-5">
          <Punto hora={vuelo.salida} ciudad={vuelo.origen} />
          <div aria-hidden className="flex flex-1 flex-col items-center gap-1 text-sky-600">
            <span className="text-xs font-medium text-slate-500">{duracion(vuelo.salida, vuelo.llegada)}</span>
            <div className="flex w-full items-center gap-2">
              <span className="size-2 rounded-full border-2 border-sky-500" />
              <span className="h-px flex-1 border-t-2 border-dotted border-sky-300" />
              <IconoAvion className="size-5 rotate-90" />
              <span className="h-px flex-1 border-t-2 border-dotted border-sky-300" />
              <span className="size-2 rounded-full bg-sky-500" />
            </div>
          </div>
          <Punto hora={vuelo.llegada} ciudad={vuelo.destino} alinear="text-right" />
        </div>
      </div>

      {/* Talón del boleto */}
      <div className="relative flex items-center justify-between gap-4 border-t-2 border-dashed border-slate-200 p-5 md:w-56 md:flex-col md:items-stretch md:justify-center md:border-l-2 md:border-t-0 md:text-center">
        <span aria-hidden className="absolute -left-3 -top-3 size-6 rounded-full bg-slate-50" />
        <span
          aria-hidden
          className="absolute -right-3 -top-3 size-6 rounded-full bg-slate-50 md:-bottom-3 md:left-auto md:right-auto md:-left-3 md:top-auto"
        />

        <div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900">{moneda.format(vuelo.precio)}</p>
          <p className="text-xs text-slate-500">por persona · MXN</p>
          <Disponibilidad asientos={vuelo.asientos} pocos={pocos} />
        </div>

        {agotado ? (
          <span className="rounded-xl bg-slate-100 px-6 py-3 text-center font-semibold text-slate-500">Agotado</span>
        ) : (
          <Link
            href={`/comprar/${vuelo.id}`}
            className="rounded-xl bg-sky-700 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Seleccionar
          </Link>
        )}
      </div>
    </article>
  );
}

function Disponibilidad({ asientos, pocos }: { asientos: number; pocos: boolean }) {
  const [texto, color] =
    asientos === 0
      ? ["Sin lugares", "bg-slate-400"]
      : asientos === 1
        ? ["¡Último lugar!", "bg-red-600"]
        : pocos
          ? [`Solo quedan ${asientos}`, "bg-amber-500"]
          : [`${asientos} lugares disponibles`, "bg-emerald-500"];

  return (
    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
      <span aria-hidden className={`size-2 rounded-full ${color}`} />
      {texto}
    </p>
  );
}

function Punto({ hora, ciudad, alinear = "" }: { hora: string; ciudad: Vuelo["origen"]; alinear?: string }) {
  return (
    <div className={alinear}>
      <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{hora}</p>
      <p className="text-sm text-slate-600">
        <abbr title={ciudad} className="font-bold no-underline">
          {CIUDADES[ciudad]}
        </abbr>
        <span className="hidden lg:inline"> · {ciudad}</span>
      </p>
    </div>
  );
}
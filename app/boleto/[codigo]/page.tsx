import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { IconoAvion } from "@/components/Iconos";
import { CIUDADES, TEMAS } from "@/lib/ciudades";
import { buscarBoleto } from "@/lib/vuelos";

export const metadata = { title: "Tu boleto | NubeAir" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const dia = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function PaginaBoleto({ params }: PageProps<"/boleto/[codigo]">) {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-5 py-10">
      <Suspense fallback={<p className="text-slate-500">Cargando tu boleto…</p>}>
        <Boleto params={params} />
      </Suspense>
    </main>
  );
}

async function Boleto({ params }: { params: PageProps<"/boleto/[codigo]">["params"] }) {
  await connection();
  const { codigo } = await params;
  if (!UUID.test(codigo)) notFound();

  const boleto = await buscarBoleto(codigo);
  if (!boleto) notFound();

  const { vuelo } = boleto;
  const tema = TEMAS[vuelo.destino];

  return (
    <>
      {vuelo.cancelado ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 font-medium text-red-800 ring-1 ring-red-200">
          Este vuelo fue cancelado por la aerolínea. Tu boleto ya no es válido para abordar.
        </p>
      ) : (
        <p className="text-sm font-semibold text-emerald-700">¡Compra confirmada!</p>
      )}
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Tu boleto</h1>
      <article className="mt-6 overflow-hidden rounded-3xl bg-white shadow-lg shadow-sky-900/10 ring-1 ring-slate-200">
        <div className={`relative overflow-hidden bg-linear-to-br p-6 text-white ${tema.fondo}`}>
          <IconoAvion className="absolute -right-6 -top-6 size-36 rotate-45 text-white/15" />
          <p className="relative text-xs font-semibold uppercase tracking-widest text-white/85">Pase de abordar</p>
          <div className="relative mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-4xl font-extrabold tracking-tight">{CIUDADES[vuelo.origen]}</p>
              <p className="text-sm text-white/90">{vuelo.origen}</p>
            </div>
            <IconoAvion className="size-7 rotate-90" />
            <div className="text-right">
              <p className="text-4xl font-extrabold tracking-tight">{CIUDADES[vuelo.destino]}</p>
              <p className="text-sm text-white/90">{vuelo.destino}</p>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 p-6">
          <Dato etiqueta="Pasajero" valor={boleto.nombre} ancho />
          <Dato etiqueta="Fecha" valor={dia.format(new Date(vuelo.fecha))} ancho mayuscula />
          <Dato etiqueta="Salida" valor={vuelo.salida} grande />
          <Dato etiqueta="Llegada" valor={vuelo.llegada} grande />
          <Dato etiqueta="Asiento" valor={boleto.asiento ?? "—"} grande />
          <Dato etiqueta="Boleto" valor={`#${String(boleto.id).padStart(6, "0")}`} grande />
        </dl>

        <p className="border-t-2 border-dashed border-slate-200 px-6 py-4 text-xs text-slate-500">
          Guarda este enlace: es tu boleto. Solo quien tenga el enlace puede verlo.
        </p>
      </article>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="flex-1 rounded-xl bg-sky-700 py-3 text-center font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          Volver al inicio
        </Link>
        <Link
          href="/mis-boletos"
          className="flex-1 rounded-xl bg-white py-3 text-center font-semibold text-sky-800 ring-1 ring-slate-300 transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          Mis boletos
        </Link>
      </div>
    </>
  );
}

function Dato({
  etiqueta,
  valor,
  grande = false,
  ancho = false,
  mayuscula = false,
}: {
  etiqueta: string;
  valor: string;
  grande?: boolean;
  ancho?: boolean;
  mayuscula?: boolean;
}) {
  return (
    <div className={ancho ? "col-span-2" : ""}>
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{etiqueta}</dt>
      <dd
        className={`mt-1 font-bold text-slate-900 ${grande ? "text-2xl tabular-nums" : "text-lg"} ${mayuscula ? "first-letter:uppercase" : ""}`}
      >
        {valor}
      </dd>
    </div>
  );
}
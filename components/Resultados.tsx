import Link from "next/link";
import { connection } from "next/server";
import { hayFiltros, leerFiltros } from "@/lib/filtros";
import { buscarVuelos } from "@/lib/vuelos";
import { Buscador } from "./Buscador";
import { TarjetaVuelo } from "./TarjetaVuelo";

export async function Resultados({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  await connection(); // lugares disponibles siempre actualizados
  const params = await searchParams;
  const filtros = leerFiltros(params);
  const vuelos = await buscarVuelos(filtros);

  return (
    <>
      <Buscador filtros={filtros} />
      <section aria-labelledby="titulo-vuelos" className="pb-14 pt-10">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="titulo-vuelos" className="text-2xl font-bold tracking-tight text-slate-900">Vuelos disponibles</h2>
          <p role="status" className="text-sm text-slate-500">
            {vuelos.length} {vuelos.length === 1 ? "resultado" : "resultados"}
          </p>
        </div>
        {vuelos.length === 0 ? (
          <p className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
            No hay vuelos con esos filtros.{" "}
            {hayFiltros(filtros) && (
              <Link href="/" className="font-semibold text-sky-800 underline">
                Quitar filtros
              </Link>
            )}
          </p>

        ) : (
          <ul className="space-y-4">
            {vuelos.map((vuelo) => (
              <li key={vuelo.id}>
                <TarjetaVuelo vuelo={vuelo} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
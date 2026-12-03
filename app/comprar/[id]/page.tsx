import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { FormularioCompra } from "@/components/FormularioCompra";
import { buscarVuelo } from "@/lib/vuelos";

const moneda = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

export default function PaginaCompra({ params }: PageProps<"/comprar/[id]">) {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-5 py-10">
      <Link href="/" className="text-sm font-medium text-indigo-700 hover:underline">
        ← Volver a los vuelos
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Completa tu compra</h1>
      <Suspense fallback={<p className="mt-8 text-slate-500">Cargando…</p>}>
        <Detalle params={params} />
      </Suspense>
    </main>
  );
}

async function Detalle({ params }: { params: PageProps<"/comprar/[id]">["params"] }) {
  await connection();
  const { id } = await params;
  const vueloId = Number(id);
  if (!Number.isInteger(vueloId) || vueloId <= 0) notFound();

  const vuelo = await buscarVuelo(vueloId);
  if (!vuelo) notFound();

  return (
    <>
      <section className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
        <p className="text-sm text-slate-500">{vuelo.fecha}</p>
        <p className="mt-1 text-lg font-bold text-slate-900">
          {vuelo.origen} → {vuelo.destino}
        </p>
        <p className="text-slate-600">
          Sale {vuelo.salida} · Llega {vuelo.llegada}
        </p>
        <p className="mt-3 text-2xl font-bold text-slate-900">{moneda.format(vuelo.precio)}</p>
      </section>

      <div className="mt-6">
        {vuelo.asientos === 0 ? (
          <p role="alert" className="rounded-xl bg-amber-50 p-4 font-medium text-amber-900 ring-1 ring-amber-200">
            Este vuelo ya no tiene lugares disponibles.
          </p>
        ) : (
          <FormularioCompra vueloId={vuelo.id} />
        )}
      </div>
    </>
  );
}
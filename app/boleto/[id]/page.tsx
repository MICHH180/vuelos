import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { buscarBoleto } from "@/lib/vuelos";

export default function PaginaBoleto({ params }: PageProps<"/boleto/[id]">) {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-5 py-10">
      <Suspense fallback={<p className="text-slate-500">Cargando tu boleto…</p>}>
        <Boleto params={params} />
      </Suspense>
    </main>
  );
}

async function Boleto({ params }: { params: PageProps<"/boleto/[id]">["params"] }) {
  await connection();
  const { id } = await params;
  const boletoId = Number(id);
  if (!Number.isInteger(boletoId) || boletoId <= 0) notFound();

  const boleto = await buscarBoleto(boletoId);
  if (!boleto) notFound();

  const { vuelo } = boleto;

  return (
    <>
      <p className="text-sm font-semibold text-emerald-700">¡Compra confirmada!</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Tu boleto</h1>

      <section className="mt-6 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
        <p className="text-sm text-slate-500">Boleto #{String(boleto.id).padStart(6, "0")}</p>
        <p className="mt-3 text-xl font-bold text-slate-900">
          {vuelo.origen} → {vuelo.destino}
        </p>
        <p className="mt-1 text-slate-600">
          {vuelo.fecha} · Sale {vuelo.salida} · Llega {vuelo.llegada}
        </p>
        <hr className="my-5 border-slate-200" />
        <p className="text-sm text-slate-500">Pasajero</p>
        <p className="font-semibold text-slate-900">{boleto.nombre}</p>
        <p className="text-slate-600">{boleto.correo}</p>
      </section>

      <Link
        href="/"
        className="mt-6 block rounded-xl bg-indigo-700 py-3 text-center font-semibold text-white hover:bg-indigo-800"
      >
        Volver al inicio
      </Link>
    </>
  );
}
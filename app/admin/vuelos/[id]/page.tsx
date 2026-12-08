import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BotonCancelarVuelo } from "@/components/BotonCancelarVuelo";
import { BotonReactivarVuelo } from "@/components/BotonReactivarVuelo";
import { FormularioEditarVuelo } from "@/components/FormularioEditarVuelo";
import { buscarVueloAdmin } from "@/lib/admin-vuelos";
import { exigirAdmin } from "@/lib/sesion";

export const metadata = { title: "Editar vuelo | NubeAir" };

export default function EditarVuelo({ params }: PageProps<"/admin/vuelos/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10">
      <Link href="/admin/vuelos" className="inline-block py-2 text-sm font-medium text-sky-800 hover:underline">
        ← Volver a los vuelos
      </Link>
      <Suspense fallback={<p className="mt-8 text-slate-500">Cargando…</p>}>
        <Contenido params={params} />
      </Suspense>
    </main>
  );
}

async function Contenido({ params }: { params: PageProps<"/admin/vuelos/[id]">["params"] }) {
  await exigirAdmin();
  const { id } = await params;
  const vueloId = Number(id);
  if (!Number.isInteger(vueloId) || vueloId <= 0) notFound();

  const vuelo = await buscarVueloAdmin(vueloId);
  if (!vuelo) notFound();

  return (
    <>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {vuelo.origen} → {vuelo.destino}
      </h1>
      <p className="mt-1 text-slate-600">
        {vuelo.fecha} · Sale {vuelo.salida} · Llega {vuelo.llegada}
      </p>

      {vuelo.cancelado ? (
                <section className="mt-8 rounded-xl bg-red-50 p-5 ring-1 ring-red-200">
                <p role="status" className="font-medium text-red-800">
                  Este vuelo está cancelado. Ya no aparece en el sitio y no se puede comprar. Los {vuelo.vendidos} boletos que se
                  vendieron se conservan.
                </p>
                <BotonReactivarVuelo vueloId={vuelo.id} />
              </section>
      ) : (
        <>
          <FormularioEditarVuelo vuelo={vuelo} />

          <section className="mt-10 rounded-3xl bg-red-50/60 p-6 ring-1 ring-red-200">
            <h2 className="text-lg font-bold text-red-900">Cancelar vuelo</h2>
            <p className="mt-1 text-sm text-red-900/80">
              El vuelo dejará de mostrarse y de venderse.
              {vuelo.vendidos > 0 && ` Ya tiene ${vuelo.vendidos} boletos vendidos: esos pasajeros verán el aviso de cancelación en su boleto.`}{" "}
              Si te equivocas, podrás reactivarlo después.
            </p>
            <BotonCancelarVuelo vueloId={vuelo.id} />
          </section>
        </>
      )}
    </>
  );
}
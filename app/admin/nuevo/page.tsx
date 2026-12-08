import Link from "next/link";
import { Suspense } from "react";
import { FormularioVuelo } from "@/components/FormularioVuelo";
import { exigirAdmin } from "@/lib/sesion";

export const metadata = { title: "Nuevo vuelo | NubeAir" };

export default function PaginaNuevoVuelo() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <Link href="/admin" className="inline-block py-2 text-sm font-medium text-sky-800 hover:underline">
        ← Volver al panel
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Crear vuelo nuevo</h1>
      <p className="mt-2 text-slate-600">Al guardarlo, el vuelo aparece al instante en la página principal.</p>
      <Suspense fallback={<p className="mt-8 text-slate-500">Verificando acceso…</p>}>
        <Formulario />
      </Suspense>
    </main>
  );
}

async function Formulario() {
  await exigirAdmin();
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" });
  return <FormularioVuelo hoy={hoy} />;
}
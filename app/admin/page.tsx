import Link from "next/link";
import { Suspense } from "react";
import { exigirAdmin } from "@/lib/sesion";

export const metadata = { title: "Panel de administración | NubeAir" };

export default function PanelAdmin() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10">
      <Link href="/" className="text-sm font-medium text-sky-800 hover:underline">
        ← Volver al sitio
      </Link>
      <Suspense fallback={<p className="mt-8 text-slate-500">Verificando acceso…</p>}>
        <Contenido />
      </Suspense>
    </main>
  );
}

async function Contenido() {
  const sesion = await exigirAdmin();

  return (
    <>
      <p className="mt-6 text-sm font-semibold text-orange-700">Panel de administración</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        Hola, {sesion.user.name.split(" ")[0]}
      </h1>
      <p className="mt-2 text-slate-600">Desde aquí administras los vuelos de NubeAir.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      <li>
          <Link
            href="/admin/vuelos"
            className="block rounded-2xl bg-white p-6 ring-1 ring-slate-200 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-sky-700"
          >
            <p className="text-lg font-bold text-slate-900">Gestionar vuelos</p>
            <p className="mt-1 text-sm text-slate-600">Ve las ventas, cambia precio o lugares y cancela vuelos.</p>
          </Link>
        </li>
        <li>

          <Link
            href="/admin/nuevo"
            className="block rounded-2xl bg-white p-6 ring-1 ring-slate-200 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-sky-700"
          >
            <p className="text-lg font-bold text-slate-900">Crear vuelo nuevo</p>
            <p className="mt-1 text-sm text-slate-600">Ruta, horario, precio y número de lugares.</p>
          </Link>
        </li>
      </ul>
    </>
  );
}
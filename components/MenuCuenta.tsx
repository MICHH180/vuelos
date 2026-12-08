import Link from "next/link";
import { esAdmin, obtenerSesion } from "@/lib/sesion";
import { BotonSalir } from "./BotonSalir";

export async function MenuCuenta() {
  const sesion = await obtenerSesion();

  if (!sesion) {
    return (
      <Link
        href="/acceso"
        className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-sky-900 shadow-sm ring-1 ring-sky-900/10 transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
      >
        Iniciar sesión
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="hidden font-medium text-slate-700 sm:inline">Hola, {sesion.user.name.split(" ")[0]}</span>
      <Link
        href="/mis-boletos"
        className="rounded-full px-3 py-2 font-semibold text-slate-700 transition-colors hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-sky-700"
      >
        Mis boletos
      </Link>
      {esAdmin(sesion) && (
        <Link
          href="/admin"
          className="rounded-full bg-orange-700 px-4 py-2 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
        >
          Panel admin
        </Link>
      )}
      <BotonSalir />
    </div>
  );
}
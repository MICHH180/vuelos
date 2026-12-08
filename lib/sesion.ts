import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function obtenerSesion() {
  return auth.api.getSession({ headers: await headers() });
}

export function esAdmin(sesion: Awaited<ReturnType<typeof obtenerSesion>>): boolean {
  return (sesion?.user as { role?: string } | undefined)?.role === "admin";
}

/** Para páginas que requieren haber iniciado sesión. */
export async function exigirSesion() {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/acceso");
  return sesion;
}

/** Para páginas y acciones solo de administradores. Si no cumple, lo manda a otra página. */
export async function exigirAdmin() {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/acceso");
  if (!esAdmin(sesion)) redirect("/");
  return sesion;
}
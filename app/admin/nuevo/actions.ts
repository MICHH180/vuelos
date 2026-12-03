"use server";

import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/sesion";
import { validarVuelo } from "@/lib/validar-vuelo";
import { crearVuelo } from "@/lib/vuelos";

export type EstadoVuelo = { error?: string } | null;

export async function crearVueloAccion(_anterior: EstadoVuelo, formData: FormData): Promise<EstadoVuelo> {
  // Las acciones se pueden llamar sin pasar por la página: se vuelve a comprobar el rol aquí.
  await exigirAdmin();

  const resultado = validarVuelo(formData);
  if (!resultado.ok) return { error: resultado.error };

  const { datos } = resultado;
  try {
    await crearVuelo(datos);
  } catch (error) {
    console.error("crearVuelo", error);
    return { error: "No pudimos guardar el vuelo. Inténtalo de nuevo." };
  }

  redirect(`/?${new URLSearchParams({ origen: datos.origen, destino: datos.destino })}`);
}
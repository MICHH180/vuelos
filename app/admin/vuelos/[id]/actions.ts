"use server";

import { redirect } from "next/navigation";
import { cancelarVuelo, buscarVueloAdmin, editarVuelo, reactivarVuelo } from "@/lib/admin-vuelos";
import { exigirAdmin } from "@/lib/sesion";

export type EstadoEdicion = { error?: string } | null;

export async function editarVueloAccion(_anterior: EstadoEdicion, formData: FormData): Promise<EstadoEdicion> {
  // Las acciones se pueden llamar sin pasar por la página: se vuelve a comprobar el rol aquí.
  await exigirAdmin();

  const id = Number(formData.get("id"));
  const precio = Number(formData.get("precio"));
  const total = Number(formData.get("asientos"));

  if (!Number.isInteger(id) || id <= 0) return { error: "Vuelo no válido." };
  if (!Number.isInteger(precio) || precio < 100 || precio > 100_000) {
    return { error: "El precio debe ser un número entero entre $100 y $100,000." };
  }
  if (!Number.isInteger(total) || total < 1 || total > 500) {
    return { error: "Los lugares deben ser un número entero entre 1 y 500." };
  }

  try {
    const actual = await buscarVueloAdmin(id);
    if (actual && total < actual.vendidos) {
      return { error: `Ya se vendieron ${actual.vendidos} boletos: no puedes dejar menos lugares que esos.` };
    }
    const resultado = await editarVuelo(id, precio, total);
    if (!resultado.ok) {
      const mensajes = {
        no_existe: "Ese vuelo ya no existe.",
        cancelado: "Este vuelo está cancelado y no se puede editar.",
        vendidos: "No se pueden quitar esos lugares porque los últimos asientos ya están vendidos.",
      } as const;
      return { error: mensajes[resultado.motivo] };
    }
  } catch (error) {
    console.error("editarVuelo", error);
    return { error: "No pudimos guardar los cambios. Inténtalo de nuevo." };
  }

  redirect("/admin/vuelos");
}

export async function cancelarVueloAccion(_anterior: EstadoEdicion, formData: FormData): Promise<EstadoEdicion> {
  await exigirAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "Vuelo no válido." };

  try {
    await cancelarVuelo(id);
  } catch (error) {
    console.error("cancelarVuelo", error);
    return { error: "No pudimos cancelar el vuelo. Inténtalo de nuevo." };
  }

  redirect("/admin/vuelos");
}


export async function reactivarVueloAccion(_anterior: EstadoEdicion, formData: FormData): Promise<EstadoEdicion> {
  await exigirAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "Vuelo no válido." };

  try {
    await reactivarVuelo(id);
  } catch (error) {
    console.error("reactivarVuelo", error);
    return { error: "No pudimos reactivar el vuelo. Inténtalo de nuevo." };
  }

  redirect("/admin/vuelos");
}
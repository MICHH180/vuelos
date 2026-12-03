"use server";

import { redirect } from "next/navigation";
import { comprarBoleto } from "@/lib/vuelos";

export type EstadoCompra = { error?: string } | null;

export async function comprar(_anterior: EstadoCompra, formData: FormData): Promise<EstadoCompra> {
  const vueloId = Number(formData.get("vueloId"));
  const nombre = String(formData.get("nombre") ?? "").trim();
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();

  if (!Number.isInteger(vueloId) || vueloId <= 0) {
    return { error: "Vuelo no válido." };
  }
  if (nombre.length < 3 || nombre.length > 80) {
    return { error: "Escribe tu nombre completo." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) {
    return { error: "Escribe un correo válido." };
  }

  let boletoId: number;
  try {
    const resultado = await comprarBoleto(vueloId, nombre, correo);
    if (!resultado.ok) {
      return { error: "Lo sentimos, ese vuelo se acaba de agotar." };
    }
    boletoId = resultado.boletoId;
  } catch (error) {
    console.error("comprar", error);
    return { error: "No pudimos completar la compra. Inténtalo de nuevo." };
  }

  redirect(`/boleto/${boletoId}`);
}
"use server";

import { redirect } from "next/navigation";
import { obtenerSesion } from "@/lib/sesion";
import { comprarBoleto } from "@/lib/vuelos";

export type EstadoCompra = { error?: string; asientoOcupado?: string } | null;

export async function comprar(_anterior: EstadoCompra, formData: FormData): Promise<EstadoCompra> {
  const vueloId = Number(formData.get("vueloId"));
  const asiento = String(formData.get("asiento") ?? "").trim().toUpperCase();
  const nombre = String(formData.get("nombre") ?? "").trim();
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();
  const clave = String(formData.get("clave") ?? "");

  if (!Number.isInteger(vueloId) || vueloId <= 0) {
    return { error: "Vuelo no válido." };
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clave)) {
    return { error: "Recarga la página e inténtalo de nuevo." };
  }
  if (!/^\d{1,3}[A-F]$/.test(asiento)) {
    return { error: "Elige tu asiento en el mapa." };
  }
  if (nombre.length < 3 || nombre.length > 80) {
    return { error: "Escribe tu nombre completo." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) {
    return { error: "Escribe un correo válido." };
  }

  // Si el cliente tiene sesión, el boleto queda ligado a su cuenta ("Mis boletos").

  const sesion = await obtenerSesion();

  let codigo: string;
  try {
    const resultado = await comprarBoleto(vueloId, asiento, nombre, correo, sesion?.user.id ?? null, clave);
    if (!resultado.ok) {
      return { error: `El asiento ${asiento} se acaba de ocupar. Elige otro.`, asientoOcupado: asiento };
    }
    codigo = resultado.codigo;
  } catch (error) {
    console.error("comprar", error);
    return { error: "No pudimos completar la compra. Inténtalo de nuevo." };
  }

  redirect(`/boleto/${codigo}`);
}
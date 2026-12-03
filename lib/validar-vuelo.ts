import { leerCiudad, type Ciudad } from "./ciudades";

export type DatosVuelo = {
  origen: Ciudad;
  destino: Ciudad;
  salida: string; // AAAA-MM-DD HH:MM
  llegada: string; // AAAA-MM-DD HH:MM
  precio: number;
  asientos: number;
};

export type ResultadoValidacion = { ok: true; datos: DatosVuelo } | { ok: false; error: string };

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function hoyEnMexico(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" });
}

function diaSiguiente(fecha: string): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function validarVuelo(formData: FormData, hoy: string = hoyEnMexico()): ResultadoValidacion {
  const origen = leerCiudad(String(formData.get("origen") ?? ""));
  const destino = leerCiudad(String(formData.get("destino") ?? ""));
  const fecha = String(formData.get("fecha") ?? "");
  const horaSalida = String(formData.get("horaSalida") ?? "");
  const horaLlegada = String(formData.get("horaLlegada") ?? "");
  const precio = Number(formData.get("precio"));
  const asientos = Number(formData.get("asientos"));

  if (!origen || !destino) return { ok: false, error: "Elige el origen y el destino." };
  if (origen === destino) return { ok: false, error: "El origen y el destino deben ser distintos." };

  if (!FECHA.test(fecha) || Number.isNaN(Date.parse(`${fecha}T00:00:00Z`))) {
    return { ok: false, error: "Elige una fecha válida." };
  }
  if (fecha < hoy) return { ok: false, error: "La fecha no puede estar en el pasado." };

  if (!HORA.test(horaSalida) || !HORA.test(horaLlegada)) {
    return { ok: false, error: "Escribe horas válidas." };
  }
  if (horaSalida === horaLlegada) return { ok: false, error: "La hora de llegada debe ser distinta a la de salida." };

  if (!Number.isInteger(precio) || precio < 100 || precio > 100_000) {
    return { ok: false, error: "El precio debe ser un número entero entre $100 y $100,000." };
  }
  if (!Number.isInteger(asientos) || asientos < 1 || asientos > 500) {
    return { ok: false, error: "Los lugares deben ser un número entero entre 1 y 500." };
  }

  // Si la hora de llegada es menor, el vuelo llega al día siguiente.
  const fechaLlegada = horaLlegada < horaSalida ? diaSiguiente(fecha) : fecha;

  return {
    ok: true,
    datos: {
      origen,
      destino,
      salida: `${fecha} ${horaSalida}`,
      llegada: `${fechaLlegada} ${horaLlegada}`,
      precio,
      asientos,
    },
  };
}
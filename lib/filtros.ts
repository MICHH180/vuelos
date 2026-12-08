import { leerCiudad, type Ciudad } from "./ciudades";

export const ORDENES = {
  salida: "Más temprano primero",
  precio_asc: "Precio: de menor a mayor",
  precio_desc: "Precio: de mayor a menor",
} as const;

export const HORARIOS = {
  manana: "Mañana (5:00 a 11:59)",
  tarde: "Tarde (12:00 a 18:59)",
  noche: "Noche (19:00 a 4:59)",
} as const;

export type Orden = keyof typeof ORDENES;
export type Horario = keyof typeof HORARIOS;

export type Filtros = {
  origen?: Ciudad;
  destino?: Ciudad;
  fecha?: string; // AAAA-MM-DD
  horario?: Horario;
  soloConLugares: boolean;
  orden: Orden;
};

type Parametros = Record<string, string | string[] | undefined>;

function texto(valor: string | string[] | undefined): string | undefined {
  return typeof valor === "string" ? valor : undefined;
}

/** Lee los filtros de la URL. Todo lo que no sea válido se ignora (nunca llega tal cual a la base de datos). */
export function leerFiltros(params: Parametros): Filtros {
  const fecha = texto(params.fecha);
  const horario = texto(params.horario);
  const orden = texto(params.orden);

  return {
    origen: leerCiudad(params.origen),
    destino: leerCiudad(params.destino),
    fecha:
      fecha && /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(`${fecha}T00:00:00Z`)) ? fecha : undefined,
    horario: horario && Object.hasOwn(HORARIOS, horario) ? (horario as Horario) : undefined,
    soloConLugares: texto(params.lugares) === "1",
    orden: orden && Object.hasOwn(ORDENES, orden) ? (orden as Orden) : "salida",
  };
}

/** ¿Hay algún filtro puesto además del orden? (para mostrar "Limpiar filtros") */
export function hayFiltros(f: Filtros): boolean {
  return Boolean(f.origen || f.destino || f.fecha || f.horario || f.soloConLugares || f.orden !== "salida");
}
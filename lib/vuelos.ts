import "server-only";
import { neon } from "@neondatabase/serverless";
import type { Ciudad } from "./ciudades";

export type Vuelo = {
  id: number;
  origen: Ciudad;
  destino: Ciudad;
  fecha: string; // AAAA-MM-DD
  salida: string; // HH:MM
  llegada: string; // HH:MM
  precio: number; // pesos mexicanos
  asientos: number;
};

export async function buscarVuelos(origen?: Ciudad, destino?: Ciudad): Promise<Vuelo[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  // Los valores viajan como parámetros: protege contra inyección SQL.
  const filas = await sql`
    SELECT id, origen, destino,
           to_char(salida, 'YYYY-MM-DD') AS fecha,
           to_char(salida, 'HH24:MI')    AS salida,
           to_char(llegada, 'HH24:MI')   AS llegada,
           precio, asientos
    FROM vuelos
    WHERE (${origen ?? null}::text IS NULL OR origen = ${origen ?? null})
      AND (${destino ?? null}::text IS NULL OR destino = ${destino ?? null})
    ORDER BY vuelos.salida

  `;

  return filas as Vuelo[];
}

export type ResultadoCompra =
  | { ok: true; boletoId: number }
  | { ok: false; motivo: "agotado" };

export async function comprarBoleto(
  vueloId: number,
  nombre: string,
  correo: string,
): Promise<ResultadoCompra> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  // Una sola instrucción: si no queda lugar, el UPDATE no devuelve nada
  // y no se crea ningún boleto.
  const filas = await sql`
    WITH apartado AS (
      UPDATE vuelos
      SET asientos = asientos - 1
      WHERE id = ${vueloId} AND asientos > 0
      RETURNING id
    )
    INSERT INTO boletos (vuelo_id, nombre, correo)
    SELECT id, ${nombre}, ${correo} FROM apartado
    RETURNING id
  `;

  if (filas.length === 0) return { ok: false, motivo: "agotado" };
  return { ok: true, boletoId: filas[0].id as number };
}

export async function buscarVuelo(id: number): Promise<Vuelo | null> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  const filas = await sql`
    SELECT id, origen, destino,
           to_char(salida, 'YYYY-MM-DD') AS fecha,
           to_char(salida, 'HH24:MI')    AS salida,
           to_char(llegada, 'HH24:MI')   AS llegada,
           precio, asientos
    FROM vuelos
    WHERE id = ${id}
  `;

  return (filas[0] as Vuelo) ?? null;
}

export type Boleto = {
  id: number;
  nombre: string;
  correo: string;
  vuelo: Vuelo;
};

export async function buscarBoleto(id: number): Promise<Boleto | null> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  const filas = await sql`
    SELECT b.id AS boleto_id, b.nombre, b.correo,
           v.id, v.origen, v.destino,
           to_char(v.salida, 'YYYY-MM-DD') AS fecha,
           to_char(v.salida, 'HH24:MI')    AS salida,
           to_char(v.llegada, 'HH24:MI')   AS llegada,
           v.precio, v.asientos
    FROM boletos b
    JOIN vuelos v ON v.id = b.vuelo_id
    WHERE b.id = ${id}
  `;

  const f = filas[0];
  if (!f) return null;

  return {
    id: f.boleto_id as number,
    nombre: f.nombre as string,
    correo: f.correo as string,

    vuelo: {
      id: f.id,
      origen: f.origen,
      destino: f.destino,
      fecha: f.fecha,
      salida: f.salida,
      llegada: f.llegada,
      precio: f.precio,
      asientos: f.asientos,
    } as Vuelo,
  };
}

export async function crearVuelo(datos: {
  origen: Ciudad;
  destino: Ciudad;
  salida: string;
  llegada: string;
  precio: number;
  asientos: number;
}): Promise<number> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  const filas = await sql`
    INSERT INTO vuelos (origen, destino, salida, llegada, precio, asientos)
    VALUES (${datos.origen}, ${datos.destino}, ${datos.salida}::timestamp, ${datos.llegada}::timestamp,
            ${datos.precio}, ${datos.asientos})
    RETURNING id
  `;

  return filas[0].id as number;
}
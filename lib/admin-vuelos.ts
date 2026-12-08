import "server-only";
import { neon } from "@neondatabase/serverless";
import type { Vuelo } from "./vuelos";

export type VueloAdmin = Vuelo & {
  total: number; // lugares que tiene el avión
  vendidos: number; // boletos vendidos
};

function conexion() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");
  return neon(url);
}

const COLUMNAS = `
  v.id, v.origen, v.destino,
  to_char(v.salida, 'YYYY-MM-DD') AS fecha,
  to_char(v.salida, 'HH24:MI')    AS salida,
  to_char(v.llegada, 'HH24:MI')   AS llegada,
  v.precio, v.asientos, v.cancelado,
  (SELECT count(*)::int FROM asientos a WHERE a.vuelo_id = v.id) AS total,
  (SELECT count(*)::int FROM boletos b WHERE b.vuelo_id = v.id)  AS vendidos
`;

/** Todos los vuelos (también cancelados) con sus ventas, los más próximos primero. */
export async function vuelosAdmin(): Promise<VueloAdmin[]> {
  const sql = conexion();
  const filas = await sql.query(`SELECT ${COLUMNAS} FROM vuelos v ORDER BY v.salida DESC, v.id DESC`);
  return filas as VueloAdmin[];
}

export async function buscarVueloAdmin(id: number): Promise<VueloAdmin | null> {
  const sql = conexion();
  const filas = await sql.query(`SELECT ${COLUMNAS} FROM vuelos v WHERE v.id = $1`, [id]);
  return (filas[0] as VueloAdmin) ?? null;
}

export type ResultadoEdicion =
  | { ok: true }
  | { ok: false; motivo: "no_existe" | "cancelado" | "vendidos" };

/**
 * Cambia el precio y/o el total de lugares de un vuelo.
 * - Más lugares: se agregan asientos nuevos al final.
 * - Menos lugares: se quitan los últimos, solo si ninguno está vendido.
 * El precio nuevo solo afecta compras futuras: los boletos ya vendidos no cambian.
 */
export async function editarVuelo(id: number, precio: number, totalNuevo: number): Promise<ResultadoEdicion> {
  const actual = await buscarVueloAdmin(id);
  if (!actual) return { ok: false, motivo: "no_existe" };
  if (actual.cancelado) return { ok: false, motivo: "cancelado" };
  if (totalNuevo < actual.vendidos) return { ok: false, motivo: "vendidos" };

  const sql = conexion();
  const total = actual.total;

  if (totalNuevo === total) {
    await sql`UPDATE vuelos SET precio = ${precio} WHERE id = ${id} AND NOT cancelado`;
    return { ok: true };
  }

  if (totalNuevo > total) {
    const filas = await sql`
      WITH v AS (
        SELECT id FROM vuelos WHERE id = ${id} AND NOT cancelado FOR UPDATE
      ), nuevos AS (
        INSERT INTO asientos (vuelo_id, codigo)
        SELECT v.id, ((g / 6) + 1)::text || substr('ABCDEF', (g % 6) + 1, 1)
        FROM v
        CROSS JOIN generate_series(${total}::int, ${totalNuevo}::int - 1) AS g
        ORDER BY g
        RETURNING id
      ), listo AS (
        UPDATE vuelos
        SET precio = ${precio}::int, asientos = asientos + (SELECT count(*)::int FROM nuevos)
        WHERE id IN (SELECT id FROM v)
        RETURNING id
      )
      SELECT id FROM listo
    `;
    return filas.length > 0 ? { ok: true } : { ok: false, motivo: "cancelado" };
  }

  // Quitar lugares: solo los últimos y solo si están libres.
  const quitar = total - totalNuevo;
  const filas = await sql`
    WITH v AS (
      SELECT id FROM vuelos WHERE id = ${id} AND NOT cancelado FOR UPDATE
    ), ultimos AS (
      SELECT id, boleto_id FROM asientos WHERE vuelo_id = ${id} ORDER BY id DESC LIMIT ${quitar}::int
    ), permitido AS (
      SELECT 1 AS ok FROM v WHERE NOT EXISTS (SELECT 1 FROM ultimos WHERE boleto_id IS NOT NULL)
    ), borrados AS (
      DELETE FROM asientos
      WHERE id IN (SELECT id FROM ultimos) AND boleto_id IS NULL AND EXISTS (SELECT 1 FROM permitido)
      RETURNING id
    ), listo AS (
      UPDATE vuelos
      SET precio = ${precio}::int, asientos = asientos - (SELECT count(*)::int FROM borrados)
      WHERE id IN (SELECT id FROM v) AND EXISTS (SELECT 1 FROM permitido)
      RETURNING id
    )
    SELECT id FROM listo
  `;
  return filas.length > 0 ? { ok: true } : { ok: false, motivo: "vendidos" };
}

/** Cancela el vuelo: deja de mostrarse y de venderse. Los boletos ya vendidos se conservan. */
export async function cancelarVuelo(id: number): Promise<boolean> {
  const sql = conexion();
  const filas = await sql`UPDATE vuelos SET cancelado = true WHERE id = ${id} RETURNING id`;
  return filas.length > 0;
}


/** Reactiva un vuelo cancelado: vuelve a mostrarse y a venderse con los lugares que tenía libres. */
export async function reactivarVuelo(id: number): Promise<boolean> {
  const sql = conexion();
  const filas = await sql`UPDATE vuelos SET cancelado = false WHERE id = ${id} RETURNING id`;
  return filas.length > 0;
}
import "server-only";
import { neon } from "@neondatabase/serverless";

export type Asiento = { codigo: string; ocupado: boolean };

export async function obtenerAsientos(vueloId: number): Promise<Asiento[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  const filas = await sql`
    SELECT codigo, boleto_id IS NOT NULL AS ocupado
    FROM asientos
    WHERE vuelo_id = ${vueloId}
    ORDER BY id
  `;

  return filas as Asiento[];
}
import "server-only";
import { neon } from "@neondatabase/serverless";
import type { Ciudad } from "./ciudades";
import type { Filtros } from "./filtros";

export type Vuelo = {
  id: number;
  origen: Ciudad;
  destino: Ciudad;
  fecha: string; // AAAA-MM-DD
  salida: string; // HH:MM
  llegada: string; // HH:MM
  precio: number; // pesos mexicanos
  asientos: number;
  cancelado: boolean;
};

export async function buscarVuelos(filtros: Filtros): Promise<Vuelo[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  // Los valores viajan como parámetros: protege contra inyección SQL.
  const filas = await sql`
    SELECT id, origen, destino,
           to_char(salida, 'YYYY-MM-DD') AS fecha,
           to_char(salida, 'HH24:MI')    AS salida,
           to_char(llegada, 'HH24:MI')   AS llegada,
           precio, asientos, cancelado
    FROM vuelos
    WHERE NOT cancelado
      AND (${filtros.origen ?? null}::text IS NULL OR origen = ${filtros.origen ?? null})
      AND (${filtros.destino ?? null}::text IS NULL OR destino = ${filtros.destino ?? null})
      AND (${filtros.fecha ?? null}::date IS NULL OR vuelos.salida::date = ${filtros.fecha ?? null}::date)
      AND (
        ${filtros.horario ?? null}::text IS NULL
        OR (${filtros.horario ?? null}::text = 'manana' AND extract(hour FROM vuelos.salida) BETWEEN 5 AND 11)
        OR (${filtros.horario ?? null}::text = 'tarde'  AND extract(hour FROM vuelos.salida) BETWEEN 12 AND 18)
        OR (${filtros.horario ?? null}::text = 'noche'  AND (extract(hour FROM vuelos.salida) >= 19 OR extract(hour FROM vuelos.salida) < 5))
      )
      AND (NOT ${filtros.soloConLugares}::boolean OR asientos > 0)
    ORDER BY
      CASE WHEN ${filtros.orden}::text = 'precio_asc'  THEN precio END ASC,
      CASE WHEN ${filtros.orden}::text = 'precio_desc' THEN precio END DESC,
      vuelos.salida ASC
  `;

  return filas as Vuelo[];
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

  // Crea el vuelo y todos sus asientos (6 por fila, A a F) en una sola operación.
  const filas = await sql`
    WITH nuevo AS (
      INSERT INTO vuelos (origen, destino, salida, llegada, precio, asientos)
      VALUES (${datos.origen}, ${datos.destino}, ${datos.salida}::timestamp, ${datos.llegada}::timestamp,
              ${datos.precio}, ${datos.asientos})
      RETURNING id
    ), sillas AS (
      INSERT INTO asientos (vuelo_id, codigo)
      SELECT nuevo.id, ((g / 6) + 1)::text || substr('ABCDEF', (g % 6) + 1, 1)
      FROM nuevo
      CROSS JOIN generate_series(0, ${datos.asientos}::int - 1) AS g

      ORDER BY g
    )
    SELECT id FROM nuevo
  `;

  return filas[0].id as number;
}

export type ResultadoCompra =
  | { ok: true; codigo: string }
  | { ok: false; motivo: "ocupado" };

  export async function comprarBoleto(
    vueloId: number,
    asiento: string,
    nombre: string,
    correo: string,
    usuarioId: string | null,
    clave: string,
  ): Promise<ResultadoCompra> {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Falta la variable DATABASE_URL");
  
    const sql = neon(url);
  
    // Cada intento de compra trae una clave única. Si la respuesta se perdió (se cayó el internet)
    // y el cliente reintenta con la misma clave, devolvemos el boleto que ya se creó: nunca se vende doble.
    const yaComprado = async (): Promise<ResultadoCompra | null> => {
      const previo = await sql`
        SELECT codigo FROM boletos WHERE clave = ${clave}::uuid AND vuelo_id = ${vueloId} AND asiento = ${asiento}
      `;
      return previo[0] ? { ok: true, codigo: previo[0].codigo as string } : null;
    };
    const repetido = await yaComprado();
    if (repetido) return repetido;
  
    // Una sola operación: aparta ESE asiento (si sigue libre), crea el boleto y descuenta el lugar.
    // FOR UPDATE hace que dos compradores del mismo asiento se turnen: el segundo ya lo encuentra ocupado.
    const filas = await sql`
      WITH libre AS (
        SELECT id FROM asientos
        WHERE vuelo_id = ${vueloId} AND codigo = ${asiento} AND boleto_id IS NULL
          AND EXISTS (SELECT 1 FROM vuelos WHERE id = ${vueloId} AND NOT cancelado)
        FOR UPDATE
      ), boleto AS (
        INSERT INTO boletos (vuelo_id, nombre, correo, asiento, usuario_id, clave)
        SELECT ${vueloId}::int, ${nombre}::text, ${correo}::text, ${asiento}::text, ${usuarioId}::text, ${clave}::uuid FROM libre
        RETURNING id, codigo
      ), marcado AS (
        UPDATE asientos SET boleto_id = (SELECT id FROM boleto)
        WHERE id IN (SELECT id FROM libre) AND boleto_id IS NULL
        RETURNING id
      ), contador AS (
        UPDATE vuelos SET asientos = asientos - 1
        WHERE id = ${vueloId} AND EXISTS (SELECT 1 FROM marcado)
        RETURNING id
      )
      SELECT codigo FROM boleto
    `;
  
    if (filas.length > 0) return { ok: true, codigo: filas[0].codigo as string };
  
    // No se pudo apartar: o alguien más lo tomó, o dos envíos con la misma clave se cruzaron
    // (doble clic). En el segundo caso el boleto ya existe y es de este mismo comprador.
    return (await yaComprado()) ?? { ok: false, motivo: "ocupado" };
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
           precio, asientos, cancelado

    FROM vuelos
    WHERE id = ${id}
  `;

  return (filas[0] as Vuelo) ?? null;
}

export type Boleto = {
  id: number;
  codigo: string;
  nombre: string;
  correo: string;
  asiento: string | null;
  vuelo: Vuelo;
};

function aBoleto(f: Record<string, unknown>): Boleto {
  return {
    id: f.boleto_id as number,
    codigo: f.codigo as string,
    nombre: f.nombre as string,
    correo: f.correo as string,
    asiento: (f.asiento as string | null) ?? null,
    vuelo: {
      id: f.id,
      origen: f.origen,
      destino: f.destino,
      fecha: f.fecha,
      salida: f.salida,
      llegada: f.llegada,
      precio: f.precio,
      asientos: f.asientos,

      cancelado: f.cancelado,
    } as Vuelo,
  };
}

/** Busca un boleto por su código secreto (el que va en el enlace). */
export async function buscarBoleto(codigo: string): Promise<Boleto | null> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");

  const sql = neon(url);

  const filas = await sql`
    SELECT b.id AS boleto_id, b.codigo, b.nombre, b.correo, b.asiento,
           v.id, v.origen, v.destino,
           to_char(v.salida, 'YYYY-MM-DD') AS fecha,
           to_char(v.salida, 'HH24:MI')    AS salida,
           to_char(v.llegada, 'HH24:MI')   AS llegada,
           v.precio, v.asientos, v.cancelado
    FROM boletos b
    JOIN vuelos v ON v.id = b.vuelo_id
    WHERE b.codigo = ${codigo}::uuid
  `;

  return filas[0] ? aBoleto(filas[0]) : null;
}

/** Boletos comprados con la sesión de este usuario, los más recientes primero. */
export async function misBoletos(usuarioId: string): Promise<Boleto[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable DATABASE_URL");


  const sql = neon(url);

  const filas = await sql`
    SELECT b.id AS boleto_id, b.codigo, b.nombre, b.correo, b.asiento,
           v.id, v.origen, v.destino,
           to_char(v.salida, 'YYYY-MM-DD') AS fecha,
           to_char(v.salida, 'HH24:MI')    AS salida,
           to_char(v.llegada, 'HH24:MI')   AS llegada,
           v.precio, v.asientos, v.cancelado
    FROM boletos b
    JOIN vuelos v ON v.id = b.vuelo_id
    WHERE b.usuario_id = ${usuarioId}
    ORDER BY v.salida DESC, b.id DESC
  `;

  return filas.map(aBoleto);
}
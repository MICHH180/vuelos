// Prueba de estrés contra la base de datos REAL: muchos compradores al mismo tiempo.
// Uso:  npx tsx --conditions react-server --env-file=.env.local scripts/prueba-sobreventa.mts
// Crea un vuelo temporal, lanza las compras y al final lo borra. No toca tus vuelos reales.
import { neon } from "@neondatabase/serverless";
import { comprarBoleto, crearVuelo } from "../lib/vuelos";

const sql = neon(process.env.DATABASE_URL!);
const verde = (t: string) => `\x1b[32m${t}\x1b[0m`;
const rojo = (t: string) => `\x1b[31m${t}\x1b[0m`;
let fallos = 0;

function revisar(descripcion: string, ok: boolean, detalle: string) {
  console.log(`  ${ok ? verde("✔") : rojo("✘")} ${descripcion}: ${detalle}`);
  if (!ok) fallos++;
}

async function comprar(vueloId: number, asiento: string, n: number, clave: string = crypto.randomUUID()) {
  return comprarBoleto(vueloId, asiento, `Comprador ${n}`, `c${n}@prueba.mx`, null, clave);
}

// Primero los asientos (apuntan a los boletos), luego los boletos y al final el vuelo.
async function borrarVuelo(id: number) {
  await sql`DELETE FROM asientos WHERE vuelo_id = ${id}`;
  await sql`DELETE FROM boletos WHERE vuelo_id = ${id}`;
  await sql`DELETE FROM vuelos WHERE id = ${id}`;
}

const manana = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
const TOTAL = 10;
const vueloId = await crearVuelo({
  origen: "Monterrey",
  destino: "Cancún",
  salida: `${manana} 10:00`,
  llegada: `${manana} 12:00`,
  precio: 999,
  asientos: TOTAL,
});
console.log(`\nVuelo de prueba #${vueloId} con ${TOTAL} asientos\n`);

try {
  console.log("Prueba 1 — 30 personas compran el MISMO asiento (1A) al mismo tiempo");
  const r1 = await Promise.all(Array.from({ length: 30 }, (_, i) => comprar(vueloId, "1A", i)));
  const ganadores = r1.filter((r) => r.ok).length;
  revisar("Solo una persona se queda con el asiento", ganadores === 1, `${ganadores} ganó, ${30 - ganadores} recibieron "ocupado"`);

  console.log("\nPrueba 2 — 60 personas pelean por los 9 asientos que quedan");
  const asientos = ["1B", "1C", "1D", "1E", "1F", "2A", "2B", "2C", "2D"];
  const r2 = await Promise.all(Array.from({ length: 60 }, (_, i) => comprar(vueloId, asientos[i % asientos.length], 100 + i)));
  const vendidos2 = r2.filter((r) => r.ok).length;
  revisar("Se venden exactamente 9 asientos, ni uno más", vendidos2 === 9, `${vendidos2} vendidos de 9 disponibles`);

  console.log("\nPrueba 3 — Sin lugares: 20 personas más intentan comprar");
  const r3 = await Promise.all(Array.from({ length: 20 }, (_, i) => comprar(vueloId, asientos[i % asientos.length], 200 + i)));
  revisar("Nadie logra comprar en un vuelo lleno", r3.every((r) => !r.ok), `${r3.filter((r) => r.ok).length} compras aceptadas`);

  console.log("\nPrueba 4 — Se cae el internet: el mismo intento se envía 5 veces (misma clave)");
  const vuelo2 = await crearVuelo({ origen: "Monterrey", destino: "Cancún", salida: `${manana} 14:00`, llegada: `${manana} 16:00`, precio: 999, asientos: 6 });
  const clave = crypto.randomUUID();
  const r4 = await Promise.all(Array.from({ length: 5 }, () => comprar(vuelo2, "1A", 300, clave)));
  const codigos = new Set(r4.filter((r) => r.ok).map((r) => (r as { codigo: string }).codigo));
  const filas4 = await sql`SELECT count(*)::int AS n FROM boletos WHERE vuelo_id = ${vuelo2}`;
  revisar("Un solo boleto, aunque se reintente", filas4[0].n === 1 && codigos.size === 1, `${filas4[0].n} boleto(s) creado(s), todos los reintentos reciben el mismo`);
  await borrarVuelo(vuelo2);

  console.log("\nVerificación final de la base de datos");
  const [v] = await sql`SELECT asientos FROM vuelos WHERE id = ${vueloId}`;
  const [a] = await sql`
    SELECT count(*)::int AS total, count(*) FILTER (WHERE boleto_id IS NULL)::int AS libres,
           count(DISTINCT boleto_id)::int AS con_boleto
    FROM asientos WHERE vuelo_id = ${vueloId}`;
  const [b] = await sql`SELECT count(*)::int AS n, count(DISTINCT asiento)::int AS distintos FROM boletos WHERE vuelo_id = ${vueloId}`;
  revisar("Boletos vendidos = asientos ocupados", b.n === TOTAL - a.libres, `${b.n} boletos, ${TOTAL - a.libres} asientos ocupados`);
  revisar("Ningún asiento tiene dos boletos", b.n === b.distintos, `${b.n} boletos en ${b.distintos} asientos distintos`);
  revisar("El contador de lugares libres es exacto", v.asientos === a.libres, `contador=${v.asientos}, asientos libres reales=${a.libres}`);
  revisar("Nunca hay lugares negativos", v.asientos >= 0, `lugares libres: ${v.asientos}`);
} finally {
  await borrarVuelo(vueloId);
  console.log("\n(Vuelo de prueba borrado)");
}

console.log(fallos === 0 ? verde("\nTODAS LAS PRUEBAS PASARON: no hay sobreventa.\n") : rojo(`\n${fallos} PRUEBA(S) FALLARON\n`));
process.exit(fallos === 0 ? 0 : 1);
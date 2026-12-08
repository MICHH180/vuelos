import { connection, type NextRequest } from "next/server";
import { leerFiltros } from "@/lib/filtros";
import { buscarVuelos } from "@/lib/vuelos";

export async function GET(request: NextRequest) {
  await connection();
  const filtros = leerFiltros(Object.fromEntries(request.nextUrl.searchParams));

  try {
    const vuelos = await buscarVuelos(filtros);
    return Response.json(vuelos);
  } catch (error) {
    console.error("GET /api/vuelos", error);
    return Response.json({ error: "No pudimos consultar los vuelos" }, { status: 500 });
  }
}
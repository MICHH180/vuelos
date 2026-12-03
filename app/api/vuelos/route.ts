import { connection, type NextRequest } from "next/server";
import { leerCiudad } from "@/lib/ciudades";
import { buscarVuelos } from "@/lib/vuelos";

export async function GET(request: NextRequest) {
  await connection();
  const params = request.nextUrl.searchParams;

  try {
    const vuelos = await buscarVuelos(
      leerCiudad(params.get("origen") ?? undefined),
      leerCiudad(params.get("destino") ?? undefined),
    );
    return Response.json(vuelos);
  } catch (error) {
    console.error("GET /api/vuelos", error);
    return Response.json({ error: "No pudimos consultar los vuelos" }, { status: 500 });
  }
}
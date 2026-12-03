export const CIUDADES = {
  "Ciudad de México": "MEX",
  Guadalajara: "GDL",
  Monterrey: "MTY",
  Cancún: "CUN",
  Tijuana: "TIJ",
} as const;

export type Ciudad = keyof typeof CIUDADES;

/** Colores y frase de cada destino, para las tarjetas. */
export const TEMAS: Record<Ciudad, { fondo: string; lema: string }> = {
  "Ciudad de México": { fondo: "from-orange-500 to-rose-700", lema: "Cultura y gastronomía" },
  Guadalajara: { fondo: "from-rose-500 to-red-700", lema: "Tequila y mariachi" },
  Monterrey: { fondo: "from-slate-600 to-indigo-800", lema: "Montañas y negocios" },
  Cancún: { fondo: "from-teal-600 to-cyan-800", lema: "Playa y mar Caribe" },
  Tijuana: { fondo: "from-sky-600 to-violet-700", lema: "Frontera y sabor" },
};

/** Acepta solo ciudades conocidas; ignora cualquier otro texto de la URL. */
export function leerCiudad(valor: string | string[] | undefined): Ciudad | undefined {
  return typeof valor === "string" && Object.hasOwn(CIUDADES, valor) ? (valor as Ciudad) : undefined;
}
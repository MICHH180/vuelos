import type { Asiento } from "@/lib/asientos";

const IZQUIERDA = ["A", "B", "C"];
const DERECHA = ["D", "E", "F"];

type Props = {
  asientos: Asiento[];
  elegido: string | null;
  alElegir: (codigo: string) => void;
};

export function MapaAsientos({ asientos, elegido, alElegir }: Props) {
  // Agrupa por fila: { 1: { A: asiento, B: asiento… }, 2: … }
  const filas = new Map<number, Map<string, Asiento>>();
  for (const asiento of asientos) {
    const partes = /^(\d+)([A-F])$/.exec(asiento.codigo);
    if (!partes) continue;
    const numero = Number(partes[1]);
    if (!filas.has(numero)) filas.set(numero, new Map());
    filas.get(numero)!.set(partes[2], asiento);
  }
  const numeros = [...filas.keys()].sort((a, b) => a - b);

  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600" aria-label="Significado de los colores">
        <Leyenda clase="bg-white ring-2 ring-slate-300" texto="Libre" />
        <Leyenda clase="bg-sky-700" texto="Tu asiento" />
        <Leyenda clase="bg-slate-200" texto="Ocupado" />
      </ul>

      <div className="mx-auto max-w-xs rounded-t-[3rem] rounded-b-2xl bg-slate-50 px-4 pb-4 pt-8 ring-1 ring-slate-200">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-slate-500">Frente del avión</p>

        <div role="group" aria-label="Mapa de asientos" className="max-h-96 space-y-2 overflow-y-auto px-2 py-1">
          {numeros.map((numero) => {
            const fila = filas.get(numero)!;
            return (
              <div key={numero} className="flex items-center justify-center gap-1.5">
                {IZQUIERDA.map((letra) => (
                  <Silla key={letra} asiento={fila.get(letra)} elegido={elegido} alElegir={alElegir} />
                ))}
                <span aria-hidden className="w-6 text-center text-xs font-semibold text-slate-400">
                  {numero}
                </span>
                {DERECHA.map((letra) => (
                  <Silla key={letra} asiento={fila.get(letra)} elegido={elegido} alElegir={alElegir} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Silla({
  asiento,
  elegido,
  alElegir,
}: {
  asiento?: Asiento;
  elegido: string | null;
  alElegir: (codigo: string) => void;
}) {
  if (!asiento) return <span aria-hidden className="size-10" />;

  const seleccionado = asiento.codigo === elegido;
  const letra = asiento.codigo.slice(-1);

  return (
    <button
      type="button"
      disabled={asiento.ocupado}
      aria-pressed={seleccionado}
      aria-label={`Asiento ${asiento.codigo}, ${asiento.ocupado ? "ocupado" : seleccionado ? "elegido" : "libre"}`}
      onClick={() => alElegir(asiento.codigo)}
      className={`flex size-10 items-center justify-center rounded-lg text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
        asiento.ocupado
          ? "cursor-not-allowed bg-slate-200 text-slate-400"
          : seleccionado
            ? "bg-sky-700 text-white"
            : "bg-white text-slate-600 ring-2 ring-slate-300 hover:bg-sky-50 hover:ring-sky-400"
      }`}
    >
      {asiento.ocupado ? "×" : letra}
    </button>
  );
}

function Leyenda({ clase, texto }: { clase: string; texto: string }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className={`size-4 rounded ${clase}`} />
      {texto}
    </li>
  );
}
import Form from "next/form";
import { CIUDADES, type Ciudad } from "@/lib/ciudades";

type Props = { origen?: Ciudad; destino?: Ciudad };

export function Buscador({ origen, destino }: Props) {
  return (
    <Form
      action="/"
      scroll={false}
      className="grid gap-4 rounded-3xl bg-white p-5 shadow-xl shadow-sky-900/10 ring-1 ring-slate-200 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6"
    >
      <Selector nombre="origen" etiqueta="¿Desde dónde sales?" valor={origen} />
      <Selector nombre="destino" etiqueta="¿A dónde vas?" valor={destino} />
      <button
        type="submit"
        className="h-12 rounded-xl bg-orange-700 px-8 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
      >
        Buscar vuelos
      </button>
    </Form>
  );
}

function Selector({ nombre, etiqueta, valor }: { nombre: string; etiqueta: string; valor?: Ciudad }) {
  return (
    <label className="text-sm font-semibold text-slate-700">
      {etiqueta}
      <select
        key={valor ?? "todas"}
        name={nombre}
        defaultValue={valor ?? ""}
        className="mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base font-normal text-slate-900 transition-colors hover:border-sky-400 focus-visible:outline-2 focus-visible:outline-sky-600"
      >
        <option value="">Todas las ciudades</option>
        {Object.entries(CIUDADES).map(([ciudad, codigo]) => (
          <option key={ciudad} value={ciudad}>
            {ciudad} ({codigo})
          </option>
        ))}
      </select>
    </label>
  );
}
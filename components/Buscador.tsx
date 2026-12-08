import Form from "next/form";
import Link from "next/link";
import { CIUDADES, type Ciudad } from "@/lib/ciudades";
import { HORARIOS, ORDENES, hayFiltros, type Filtros } from "@/lib/filtros";

const campo =
  "mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base font-normal text-slate-900 transition-colors hover:border-sky-400 focus-visible:outline-2 focus-visible:outline-sky-600";

export function Buscador({ filtros }: { filtros: Filtros }) {
  // Al cambiar los filtros, el formulario se reinicia con los valores nuevos.
  const clave = JSON.stringify(filtros);

  return (
    <Form
      key={clave}
      action="/"
      scroll={false}
      className="rounded-3xl bg-white p-5 shadow-xl shadow-sky-900/10 ring-1 ring-slate-200 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Selector nombre="origen" etiqueta="¿Desde dónde sales?" valor={filtros.origen} />
        <Selector nombre="destino" etiqueta="¿A dónde vas?" valor={filtros.destino} />
        <button
          type="submit"
          className="h-12 rounded-xl bg-orange-700 px-8 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
        >
          Buscar vuelos
        </button>
      </div>

      <details className="group mt-4 border-t border-slate-200 pt-4" open={hayFiltros({ ...filtros, origen: undefined, destino: undefined })}>
        <summary className="cursor-pointer text-sm font-semibold text-sky-800 focus-visible:outline-2 focus-visible:outline-sky-700">
          Filtrar y ordenar
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-semibold text-slate-700">
            Fecha
            <input type="date" name="fecha" defaultValue={filtros.fecha ?? ""} className={campo} />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Horario de salida
            <select name="horario" defaultValue={filtros.horario ?? ""} className={campo}>
              <option value="">Cualquier horario</option>
              {Object.entries(HORARIOS).map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Ordenar por
            <select name="orden" defaultValue={filtros.orden} className={campo}>
              {Object.entries(ORDENES).map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-3 self-end rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-700 sm:h-12">
            <input
              type="checkbox"
              name="lugares"
              value="1"
              defaultChecked={filtros.soloConLugares}
              className="size-5 accent-sky-700"
            />
            Solo con lugares disponibles
          </label>
        </div>
        {hayFiltros(filtros) && (
          <Link href="/" className="mt-2 inline-block py-2 text-sm font-semibold text-slate-600 underline hover:text-slate-900">
            Limpiar todo
          </Link>
        )}
      </details>
    </Form>
  );
}

function Selector({ nombre, etiqueta, valor }: { nombre: string; etiqueta: string; valor?: Ciudad }) {
  return (
    <label className="text-sm font-semibold text-slate-700">
      {etiqueta}
      <select name={nombre} defaultValue={valor ?? ""} className={campo}>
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
const BENEFICIOS = [
    {
      titulo: "Lugar garantizado",
      texto: "Nunca vendemos de más: si compras tu boleto, tu asiento es tuyo.",
      icono: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
    },
    {
      titulo: "Precios claros",
      texto: "Ves el precio final en pesos mexicanos, sin cargos escondidos.",
      icono: "M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
    },
    {
      titulo: "Sin sorpresas",
      texto: "Si se va tu internet te avisamos al instante y no se cobra nada a medias.",
      icono: "M8.288 15.038a5.25 5.25 0 0 1 7.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 0 1 1.06 0Z",
    },
  ];
  
  export function Beneficios() {
    return (
      <section aria-labelledby="titulo-beneficios" className="bg-sky-50 px-5 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 id="titulo-beneficios" className="text-2xl font-bold tracking-tight text-slate-900">
            Viaja con tranquilidad
          </h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {BENEFICIOS.map((b) => (
              <li key={b.titulo} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-sky-700 shadow-sm ring-1 ring-sky-100">
                  <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-none stroke-current stroke-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d={b.icono} />
                  </svg>
                </span>
                <div>
                  <h3 className="font-bold text-slate-900">{b.titulo}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{b.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }
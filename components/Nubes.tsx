function Ciudad({ x, y }: { x: number; y: number }) {
  return (
    <g fill="white">
      <circle cx={x} cy={y} r="16" opacity="0.28" />
      <circle cx={x} cy={y} r="6" />
    </g>
  );
}

function Avion({ x, y, giro }: { x: number; y: number; giro: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(1.6) translate(-12 -12)`} fill="white">
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
    </g>
  );
}

/** Fondo del encabezado: rutas de vuelo punteadas que unen ciudades, sobre un cielo suave. */
export function Nubes() {
  const ruta = { fill: "none", stroke: "white", strokeWidth: 3, strokeLinecap: "round" as const, strokeDasharray: "1 12" };
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        <radialGradient id="sol" cx="82%" cy="18%" r="45%">
          <stop offset="0" stopColor="#fff7ed" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#fde68a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="420" fill="url(#sol)" />
      <g opacity="0.9">
        <path d="M 760 330 C 900 80, 1180 40, 1330 150" {...ruta} />
        <path d="M 1330 150 C 1260 260, 1060 330, 880 300" {...ruta} opacity="0.7" />
        <path d="M 560 380 C 760 220, 1000 200, 1160 300" {...ruta} opacity="0.55" />
        <Ciudad x={760} y={330} />
        <Ciudad x={1330} y={150} />
        <Ciudad x={880} y={300} />
        <Ciudad x={1160} y={300} />
        <Avion x={1085} y={74} giro={52} />
        <Avion x={1010} y={232} giro={-12} />
      </g>
    </svg>
  );
}
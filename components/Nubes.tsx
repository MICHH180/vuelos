function Nube({ x, y, escala, opacidad }: { x: number; y: number; escala: number; opacidad: number }) {
    return (
      <g transform={`translate(${x} ${y}) scale(${escala})`} opacity={opacidad} fill="white">
        <circle cx="40" cy="50" r="30" />
        <circle cx="85" cy="35" r="38" />
        <circle cx="135" cy="50" r="32" />
        <rect x="10" y="50" width="155" height="32" rx="16" />
      </g>
    );
  }
  
  export function Nubes() {
    return (
      <svg
        aria-hidden
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <Nube x={1040} y={40} escala={1.5} opacidad={0.85} />
        <Nube x={760} y={170} escala={0.9} opacidad={0.6} />
        <Nube x={1230} y={210} escala={1} opacidad={0.7} />
        <Nube x={-20} y={250} escala={1.4} opacidad={0.55} />
        <Nube x={420} y={20} escala={0.8} opacidad={0.5} />
      </svg>
    );
  }
const nodes = [
  // Name, role, wide bounds (x, y, width), narrow bounds.
  ["Publisher", "Your app", [4, 88, 144], [64, 4, 192]],
  ["Express API", "Saves event", [200, 88, 160], [64, 108, 192]],
  ["PostgreSQL", "Queue + history", [412, 88, 188], [64, 212, 192]],
  ["Workers", "Sign + send", [676, 88, 148], [64, 316, 192]],
  ["Receiver A", "Delivered", [904, 12, 172], [4, 440, 144]],
  ["Receiver B", "Retry scheduled", [904, 164, 172], [172, 440, 144]],
] as const;

function Diagram({ compact = false }: { compact?: boolean }) {
  const id = compact ? "delivery-tall" : "delivery-wide";
  const links = compact
    ? ["M160 76V106", "M160 180V210", "M136 284V314", "M184 316V286",
       "M128 388V404Q128 412 120 412H84Q76 412 76 420V438", "M192 388V404Q192 412 200 412H236Q244 412 244 420V438"]
    : ["M148 124H198", "M360 124H410", "M600 112H674", "M676 136H602",
       "M824 112H856Q864 112 864 104V56Q864 48 872 48H902", "M824 136H856Q864 136 864 144V192Q864 200 872 200H902"];

  return (
    <svg className={id} viewBox={compact ? "0 0 320 516" : "0 0 1080 248"} role="img"
      aria-labelledby={`${id}-title ${id}-desc`} fill="var(--ink)" textAnchor="middle">
      <title id={`${id}-title`}>EventRelay delivery architecture</title>
      <desc id={`${id}-desc`}>A publisher sends an event to the API, PostgreSQL queues each delivery, and workers record attempts as they send signed requests to two independent receivers.</desc>
      <defs>
        <marker id={`${id}-arrow`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0 0L7 3.5L0 7Z" />
        </marker>
      </defs>
      {links.map((d, i) => (
        <path key={d} d={d} stroke="var(--ink)" strokeWidth="2" fill="none"
          strokeDasharray={i === 3 ? "5 4" : undefined} markerEnd={`url(#${id}-arrow)`} />
      ))}
      {nodes.map(([name, note, wide, narrow]) => {
        const [x, y, w] = compact ? narrow : wide;
        return (
          <g key={name}>
            <rect x={x} y={y} width={w} height="72" rx="8" stroke="var(--ink)" strokeWidth="2"/>
            <text x={x + w / 2} y={y + 31} fontWeight="680" fontSize={compact ? 18 : 21}>{name}</text>
            <text x={x + w / 2} y={y + 54} fontSize={compact ? 15 : 17}>{note}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Architecture() {
  return <div className="architecture-map"><Diagram /><Diagram compact /></div>;
}

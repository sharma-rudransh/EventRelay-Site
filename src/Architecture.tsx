import { memo, useEffect, useState } from "react";

const nodes = [
  // Name, role, wide bounds (x, y, width), narrow bounds.
  ["Publisher", "Your app", [4, 88, 144], [64, 4, 192]],
  ["Express API", "Saves event", [200, 88, 160], [64, 80, 192]],
  ["PostgreSQL", "Queue + history", [412, 88, 188], [64, 156, 192]],
  ["Workers", "Sign + send", [676, 88, 148], [64, 232, 192]],
  ["Receiver A", "Delivered", [904, 12, 172], [4, 324, 144]],
  ["Receiver B", "Retry scheduled", [904, 164, 172], [172, 324, 144]],
] as const;

const trace = [
  { paths: [0], text: "Your app publishes an order event." },
  { paths: [1], text: "The API saves one event and two deliveries in PostgreSQL." },
  { paths: [2], text: "Workers claim both deliveries from the queue." },
  { paths: [4, 5], text: "Workers send a signed request to each receiver." },
  { paths: [3], text: "A returns 200. B times out. Workers log both attempts.", receiverB: "Timed out" },
  { paths: [2], text: "When the retry is due, a worker claims B’s delivery.", receiverB: "Retrying" },
  { paths: [5], text: "Only B gets another request. A is already done.", receiverB: "Retrying" },
  { paths: [3], text: "B returns 200. The worker records the successful retry.", receiverB: "Delivered" },
  { paths: [], text: "Both deliveries succeeded. A got one request, B got two.", receiverB: "Delivered" },
];

const Diagram = memo(function Diagram({ compact = false, step }: { compact?: boolean; step: number }) {
  const id = compact ? "delivery-tall" : "delivery-wide";
  const current = trace[step];
  const links = compact
    ? ["M160 56V78", "M160 132V154", "M136 208V230", "M184 232V210",
       "M128 284V294Q128 302 120 302H84Q76 302 76 310V322", "M192 284V294Q192 302 200 302H236Q244 302 244 310V322"]
    : ["M148 124H198", "M360 124H410", "M600 112H674", "M676 136H602",
       "M824 112H856Q864 112 864 104V56Q864 48 872 48H902", "M824 136H856Q864 136 864 144V192Q864 200 872 200H902"];

  return (
    <svg className={id} viewBox={compact ? "0 0 320 380" : "0 0 1080 248"} role="img"
      aria-labelledby={`${id}-title ${id}-desc`} fill="var(--ink)" textAnchor="middle">
      <title id={`${id}-title`}>EventRelay delivery architecture</title>
      <desc id={`${id}-desc`}>A publisher sends an event to the API, PostgreSQL queues each delivery, and workers record attempts as they send signed requests to two independent receivers.</desc>
      <defs>
        <marker id={`${id}-arrow`} viewBox="0 0 7 7" markerWidth={compact ? 5 : 7} markerHeight={compact ? 5 : 7} refX="6" refY="3.5" orient="auto">
          <path d="M0 0L7 3.5L0 7Z" />
        </marker>
      </defs>
      {links.map((d, i) => (
        <path key={d} d={d} stroke="var(--ink)" strokeWidth="2" fill="none"
          strokeDasharray={i === 3 ? "5 4" : undefined} markerEnd={`url(#${id}-arrow)`} />
      ))}
      {current?.paths.map(i => (
        <path key={`${step}-${i}`} className="packet" d={links[i]} fill="none" pathLength="1" strokeLinecap="round"/>
      ))}
      {nodes.map(([name, note, wide, narrow], i) => {
        const [x, y, w] = compact ? narrow : wide;
        let label: string = note;
        if (current && name === "Receiver A") label = current.receiverB ? "Delivered" : "Waiting";
        if (current && name === "Receiver B") label = current.receiverB ?? "Waiting";
        return (
          <g key={name} data-result={i >= 4 ? label : undefined}>
            <rect x={x} y={y} width={w} height={compact ? 52 : 72} rx="8" stroke="var(--ink)" strokeWidth="2"/>
            <text x={x + w / 2} y={y + (compact ? 22 : 31)} fontWeight="680" fontSize={compact ? 18 : 21}>{name}</text>
            <text x={x + w / 2} y={y + (compact ? 42 : 55)} fontSize={compact ? 17 : 19} fontWeight="450">{label}</text>
          </g>
        );
      })}
    </svg>
  );
});

export default function Architecture() {
  const [step, setStep] = useState(-1);
  const [paused, setPaused] = useState(false);
  const finished = step === trace.length - 1;
  const running = step >= 0 && !finished && !paused;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setStep(step + 1), 2200);
    return () => clearTimeout(timer);
  }, [running, step]);

  return (
    <div className="architecture-map" data-paused={paused}>
      <Diagram step={step} />
      <Diagram compact step={step} />
      <p role="status"><span key={step}>{trace[step]?.text ?? "If B times out, workers retry B without sending another request to A."}</span></p>
      <button className="primary trace" onClick={event => {
        if (step < 0 || finished) {
          event.currentTarget.parentElement?.scrollIntoView({ block: "nearest" });
          setStep(0);
        } else setPaused(!paused);
      }}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d={running ? "M4 3h4v14H4zm8 0h4v14h-4z" : "M4 2l13 8-13 8Z"} />
        </svg>
        {step < 0 ? "Trace a delivery" : finished ? "Replay delivery" : running ? "Pause" : "Resume"}
      </button>
    </div>
  );
}

import { memo, useEffect, useRef, useState } from "react";
import illustrations from "./delivery.svg?raw";

const nodes = [
  // Artwork, name, role, desktop center, phone center.
  ["publisher", "Publisher", "Your app", [78, 127], [219, 28]],
  ["api", "Express API", "Accepts events", [302, 127], [111, 106]],
  ["database", "PostgreSQL", "Queue + history", [526, 127], [219, 184]],
  ["worker", "Workers", "Sign + send", [750, 127], [111, 262]],
  ["mailbox", "Receiver A", "", [1010, 48], [71, 354]],
  ["mailbox", "Receiver B", "", [1010, 205], [259, 354]],
] as const;

const publish = "Your app publishes one event. The API queues two deliveries.";
type Scene = { caption: string; legs: number[]; receiverB?: string };
const still: Scene = { legs: [], receiverB: "Delivered", caption: "A succeeds on the first attempt. B times out and succeeds on retry." };
const sequence: (Scene & { end: number })[] = [
  { end: 1200, legs: [0], caption: publish },
  { end: 2400, legs: [1], caption: publish },
  { end: 3600, legs: [2], caption: publish },
  { end: 5200, legs: [3, 4], caption: "Workers send a signed request to each receiver." },
  { end: 7500, legs: [], receiverB: "Timed out", caption: "A replies with 200. B times out." },
  { end: 9100, legs: [4], receiverB: "Retrying", caption: "Only B gets a second request." },
  { end: 12200, legs: [], receiverB: "Delivered", caption: "Both delivered. One attempt for A, two for B." },
];

const Diagram = memo(function Diagram({ compact = false, scene }: { compact?: boolean; scene: Scene }) {
  const id = compact ? "delivery-tall" : "delivery-wide";
  const receiverA = scene.receiverB ? "Delivered" : "Waiting";
  const routes = compact ? [
    "M219 28Q219 67 165 67T111 106",
    "M111 106Q111 145 165 145T219 184",
    "M219 184Q219 223 165 223T111 262",
    "M111 262Q111 286 91 308T71 354",
    "M111 262Q111 308 185 308T259 354",
  ] : [
    "M78 127Q134 91 190 91T302 127",
    "M302 127Q358 91 414 91T526 127",
    "M526 127Q582 91 638 91T750 127",
    "M750 127Q815 48 880 48T1010 48",
    "M750 127Q815 205 880 205T1010 205",
  ];
  return (
    <svg className={id} viewBox={compact ? "0 0 330 430" : "0 0 1100 300"} role="img"
      aria-labelledby={`${id}-title ${id}-desc`} fill="var(--ink)" textAnchor="middle">
      <title id={`${id}-title`}>EventRelay delivery architecture</title>
      <desc id={`${id}-desc`}>The API saves an event in PostgreSQL. Workers send signed requests to A and B. A succeeds, B times out, and only B receives a retry. Both deliveries succeed.</desc>
      {routes.map((d, i) => (
        <g key={d} className="route" fill="none" strokeLinecap="round">
          <path d={d} stroke="#656174" strokeWidth="3" strokeDasharray="1 8" markerMid={scene.legs.includes(i) ? undefined : "url(#route-arrow)"} />
          <g visibility={scene.legs.includes(i) ? "visible" : "hidden"}>
            <path d={d} className="trail" stroke="var(--action)" strokeWidth="4" />
            <use href="#symbol" stroke="var(--ink)" strokeWidth="5" />
          </g>
        </g>
      ))}
      {nodes.map(([art, name, role, wide, narrow], i) => {
        const [x, y] = compact ? narrow : wide;
        const side = compact && i < 4;
        const result = role ? undefined : i === 4 ? receiverA : scene.receiverB ?? "Waiting";
        const delivered = result === "Delivered";
        const labelY = side ? -3 : compact ? 48 : i < 4 ? 81 : 65;
        return (
          <g key={name} transform={`translate(${x} ${y})`} data-result={result}>
            <g transform={`scale(${compact ? .56 : i < 4 ? 1 : .88})`} stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
              <use href={`#${art}`} />
              {delivered && <use href="#letter" />}
              {!role && <g transform="translate(20 -3)">
                <path className="mail-flag" d="M0 0V-41H24V-24H0" fill={delivered ? "#7cdcb4" : "var(--red)"} />
                <circle r="5" fill="var(--white)" />
              </g>}
            </g>
            <g transform={`translate(${side ? (i % 2 ? 123 : -123) : 0} ${labelY})`}>
              <text fontSize={compact ? 19 : 23} fontWeight="680">{name}</text>
              <text y={compact ? 21 : 24} fontSize={compact ? 17 : 19} fontWeight={role ? 420 : 550}
                fill={delivered ? "#086046" : result === "Timed out" ? "#b52e18" : "#464457"}>{role || result}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
});

export default function Architecture() {
  const map = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);
  const [scene, setScene] = useState(still);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const running = visible && !paused;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => {
      setPaused(motion.matches);
      elapsed.current = 0;
      setScene(motion.matches ? still : { legs: [], caption: publish });
    };
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
      sync();
    }, { threshold: .35 });
    preference();
    observer.observe(map.current!);
    motion.addEventListener("change", preference);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const diagrams = Array.from(map.current!.querySelectorAll(":scope > svg"), svg => {
      const compact = svg.classList.contains("delivery-tall");
      return Array.from(svg.querySelectorAll(".route"), route => {
        const path = route.querySelector<SVGPathElement>(".trail")!;
        const ball = route.querySelector("use")!;
        const length = path.getTotalLength();
        const tail = compact ? 24 : 42;
        path.setAttribute("stroke-dasharray", `${tail} ${length + tail}`);
        return { path, ball, length, tail, scale: compact ? .21 : .32 };
      });
    });
    let frame = 0;
    let last = 0;
    let previousStep = -1;
    function tick(now: number) {
      if (last) elapsed.current = (elapsed.current + now - last) % sequence[sequence.length - 1].end;
      last = now;
      const index = sequence.findIndex(scene => elapsed.current < scene.end);
      if (index !== previousStep) {
        setScene(sequence[index]);
        previousStep = index;
      }
      const start = sequence[index - 1]?.end ?? 0;
      const progress = (elapsed.current - start) / (sequence[index].end - start);
      for (const leg of sequence[index].legs) {
        for (const routes of diagrams) {
          const { path, ball, length, tail, scale } = routes[leg];
          // Skip the first few pixels hidden behind the sending illustration.
          const distance = length * (.09 + .91 * progress);
          const { x, y } = path.getPointAtLength(distance);
          path.setAttribute("stroke-dashoffset", String(tail - distance));
          ball.setAttribute("transform", `translate(${x} ${y}) rotate(${distance}) scale(${scale})`);
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div className="architecture-map" ref={map}>
      <div dangerouslySetInnerHTML={{ __html: illustrations }} />
      <Diagram scene={scene} />
      <Diagram compact scene={scene} />
      <div className="trace-caption">
        <p><span key={scene.caption}>{scene.caption}</span></p>
        <button className="trace" aria-label={paused ? "Play delivery animation" : "Pause delivery animation"} onClick={() => setPaused(!paused)}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M4 2l13 8-13 8Z" : "M4 3h4v14H4zm8 0h4v14h-4z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}

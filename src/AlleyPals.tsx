import { useEffect, useRef, useState } from "react";
import artwork from "./alley-pals.svg?raw";
import { createPose } from "./motion";

export default function AlleyPals() {
  const figure = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState<boolean | null>(null);
  const time = useRef(0);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused !== false) return;
    const node = figure.current!;
    const pose = createPose(node);
    let frame = 0;
    let previous = 0;
    let visible = false;
    function tick(now: number) {
      if (previous) time.current = (time.current + (now - previous) * 0.78) % 5900;
      previous = now;
      pose(time.current);
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [paused]);

  return (
    <figure ref={figure} className="relative">
      <div dangerouslySetInnerHTML={{ __html: artwork }} />
      <figcaption className="flex items-center justify-center" aria-hidden="true">
        <svg width="23" height="23" viewBox="-38 -38 76 76"><use href="#symbol" /></svg>
        <strong>Webhook</strong><span id="delivery">Delivered on retry</span>
      </figcaption>
      {paused !== null && (
        <button className="pause" aria-label={paused ? "Play animation" : "Pause animation"} onClick={() => setPaused(!paused)}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M4 2l13 8-13 8Z" : "M4 3h4v14H4zm8 0h4v14h-4z"} />
          </svg>
        </button>
      )}
    </figure>
  );
}

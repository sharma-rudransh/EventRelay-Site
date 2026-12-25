import { useRef, useState } from "react";
import ExternalLink from "./ExternalLink";

const videoId = import.meta.env.VITE_WILLOW_BOOKS_YOUTUBE_ID?.trim();
const hasVideo = Boolean(videoId && /^[\w-]{11}$/.test(videoId));
const title = `Willow Books ${hasVideo ? "walkthrough" : "preview"}`;

export default function Walkthrough({ guide }: { guide: string }) {
  const [status, setStatus] = useState<"ready" | "started" | "failed">("ready");
  const preview = useRef<HTMLVideoElement>(null);
  return (
    <section id="walkthrough">
      <div className="frame spread">
        <div className="story">
          <strong>Video {hasVideo ? "walkthrough" : "preview"}</strong>
          <h2>Willow Books</h2>
          <p>See what happens when a bookstore submits the same order twice, then follow a failed webhook through a retry.</p>
          <ExternalLink className="text-link external" href={guide}>Dashboard guide</ExternalLink>
        </div>
        <div className="player">
          {hasVideo ? (
            status === "started" ? (
              <iframe
                ref={node => node?.focus({ preventScroll: true })}
                title={title}
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : <img src="/images/willow-poster.webp" alt="" width="1280" height="720" loading="lazy" />
          ) : (
            <video
              ref={preview}
              aria-label={title}
              src="/willow-preview.mp4"
              controls
              playsInline
              preload="none"
              poster="/images/willow-poster.webp"
              onPlay={() => setStatus("started")}
              onError={() => setStatus("failed")}
            />
          )}
          {status !== "started" && (
            <button className="play-video" aria-label={`${status === "failed" ? "Retry" : "Play"} ${title}`} onClick={() => {
              if (hasVideo) setStatus("started");
              else {
                const video = preview.current!;
                video.focus({ preventScroll: true });
                if (video.error) video.load();
                void video.play().catch(() => setStatus("failed"));
              }
            }}>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                <path d="M6 3Q6 1 8 2L22 11Q23 12 22 13L8 22Q6 23 6 21Z"/>
              </svg>
            </button>
          )}
          {!hasVideo && status === "ready" && <span className="duration">0:20</span>}
          {status === "failed" && <span role="alert" className="duration">Can’t play video. Press play to retry.</span>}
        </div>
        {hasVideo && <ExternalLink className="youtube" href={`https://www.youtube.com/watch?v=${videoId}`}>Watch on YouTube</ExternalLink>}
      </div>
    </section>
  );
}

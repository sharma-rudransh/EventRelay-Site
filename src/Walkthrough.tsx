import { useState } from "react";

const videoId = import.meta.env.VITE_WILLOW_BOOKS_YOUTUBE_ID?.trim();
const hasVideo = Boolean(videoId && /^[\w-]{11}$/.test(videoId));

export default function Walkthrough({ guide }: { guide: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="walkthrough">
      <div className="frame spread">
        <div className="story">
          <span className="kicker">Dashboard walkthrough</span>
          <h2>Willow Books</h2>
          <p>Willow Books submits <code>order.created</code> twice with the same payload and idempotency key. EventRelay returns the original event ID. Only one event appears in the dashboard.</p>
          <p>In Failure Lab, two separate test events show what happens when the receiver can’t accept a delivery.</p>
          <details>
            <summary>Temporary failure: 503 to 200</summary>
            <p>The test receiver returns <code>503</code> on the first attempt. A retry gets <code>200</code>. Open the event in the dashboard to see both attempts under one delivery ID.</p>
          </details>
          <details>
            <summary>Permanent rejection: 410</summary>
            <p>The receiver rejects the request with <code>410</code>. Open the dead letter in Inbox and replay it as an owner. The test receiver still rejects it, so the new attempt appears alongside the first.</p>
          </details>
          <a className="text-link" href={guide}>Dashboard guide</a>
        </div>
        <div className="book">
          {playing ? (
            <iframe
              title="Willow Books: EventRelay dashboard walkthrough"
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <>
              <img src="/images/willow.svg" width="640" height="410" alt="" loading="lazy" />
              {hasVideo && (
                <button className="primary video" onClick={() => setPlaying(true)}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                    <path d="M4 1l12 8-12 8Z" />
                  </svg>
                  Play walkthrough
                </button>
              )}
            </>
          )}
          {hasVideo && (
            <a className="youtube" href={`https://www.youtube.com/watch?v=${videoId}`}>Open walkthrough on YouTube</a>
          )}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import AlleyPals from "./AlleyPals";
import Architecture from "./Architecture";
import ExternalLink from "./ExternalLink";
import Walkthrough from "./Walkthrough";
import reader from "./willow.svg?raw";

const repo = "https://github.com/sharma-rudransh/EventRelay";
const docs = `${repo}/blob/main/docs`;

function Header() {
  useEffect(() => {
    // Vite's client-only page can load before the browser has a fragment target.
    if (import.meta.env.DEV && location.hash && !document.querySelector(":target")) {
      location.replace(location.hash);
    }
    const chapters = document.getElementById("chapters")!;
    const links = Array.from(chapters.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const phone = matchMedia("(max-width: 900px)");
    const closeMenu = () => chapters.hidePopover?.();
    const sections = links.map(link => document.querySelector(link.hash)!);
    let active: HTMLAnchorElement | undefined;
    function markSection() {
      const line = Math.max(160, innerHeight * .32);
      const current = links.find((_, i) => {
        const { top, bottom } = sections[i].getBoundingClientRect();
        return top <= line && bottom > line;
      });
      if (current === active) return;
      active?.removeAttribute("aria-current");
      current?.setAttribute("aria-current", "location");
      active = current;
    }
    markSection();
    phone.addEventListener("change", closeMenu);
    window.addEventListener("scroll", markSection, { passive: true });
    window.addEventListener("resize", markSection);
    return () => {
      phone.removeEventListener("change", closeMenu);
      window.removeEventListener("scroll", markSection);
      window.removeEventListener("resize", markSection);
    };
  }, []);

  return (
    <header>
      <nav aria-label="Project" className="frame flex items-center" onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.querySelector<HTMLElement>(".chapters")?.hidePopover?.();
        }
      }}>
        <a className="brand" href="#top" aria-label="EventRelay home">
          <img src="/wordmark.svg" alt="EventRelay" width="504" height="160" />
        </a>
        <div className="chapters" id="chapters" popover="auto" onClick={event => {
          if (event.target instanceof Element && event.target.closest("a")) event.currentTarget.hidePopover?.();
        }}>
          <a href="#delivery-guide">How it works</a>
          <a href="#walkthrough">Video</a>
          <a href="#quickstart">Quickstart</a>
          <a href="#architecture">Architecture</a>
          <a href="#faq">FAQ</a>
          <ExternalLink className="external" href={`${repo}/tree/main/docs`}>Docs</ExternalLink>
        </div>
        <ExternalLink href={repo} className="github">GitHub</ExternalLink>
        <button className="menu-toggle" popoverTarget="chapters" aria-label="Navigation menu">
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M3 6H23" />
            <path d="M3 13H23" />
            <path d="M3 20H23" />
          </svg>
        </button>
      </nav>
    </header>
  );
}

function AttemptHistory() {
  const [rejected, setRejected] = useState(false);
  return (
    <div className="log">
      <img src="/images/airmail.svg" alt="" width="206" height="132" />
      <h3>Attempt history</h3>
      <fieldset className="scenarios">
        <legend>Failure Lab examples</legend>
        <label>
          <input type="radio" name="failure" checked={!rejected} onChange={() => setRejected(false)} />
          Temporary<span> failure</span>
        </label>
        <label>
          <input type="radio" name="failure" checked={rejected} onChange={() => setRejected(true)} />
          Permanent<span> rejection</span>
        </label>
      </fieldset>
      <div role="status" aria-atomic="true">
        <ol>
          <li>
            <span>First attempt</span>
            <strong>{rejected ? <><code>410</code> Gone</> : <><code>503</code> Service Unavailable</>}</strong>
          </li>
          <li className={rejected ? "stopped" : undefined}>
            <span>{rejected ? "No automatic retry" : "Automatic retry"}</span>
            <strong>{rejected ? "Dead-letter inbox" : <><code>200</code> OK</>}</strong>
          </li>
        </ol>
        <div className="outcome">
          {rejected ? "1 attempt" : "2 attempts"}
          <strong key={String(rejected)}>{rejected ? "Dead letter" : "Delivered"}</strong>
        </div>
      </div>
    </div>
  );
}

function Delivery() {
  return (
    <section id="delivery-guide" className="frame">
      <div className="delivery-intro">
        <h2>One event. <span>Many endpoints.</span></h2>
        <p>A <code>202</code> means EventRelay saved your event. Each matching subscription gets its own delivery, so one slow endpoint won’t hold up the others.</p>
      </div>
      <div className="spread">
        <AttemptHistory />
        <div>
          <ol className="steps">
            <li>
              <span className="step-track" aria-hidden="true" />
              <h3>Sign each request</h3>
              <p>A worker signs the payload and timestamp. Your server can verify the sender and use the delivery ID to spot duplicates.</p>
            </li>
            <li>
              <span className="step-track" aria-hidden="true" />
              <h3>Retry the delivery that failed</h3>
              <p>After a timeout or <code>503</code>, EventRelay can retry for up to two hours. The dashboard shows every attempt and its outcome.</p>
            </li>
            <li>
              <h3>Replay a dead letter</h3>
              <p>A <code>410</code> or an expired retry window sends the delivery to the dead-letter inbox. After a fix, an owner can replay eligible deliveries to their original endpoints.</p>
            </li>
          </ol>
          <a className="text-link" href="#architecture">See the architecture</a>
        </div>
      </div>
    </section>
  );
}

function Quickstart() {
  const [platform, setPlatform] = useState("macOS");
  const windows = platform === "Windows";
  const commands = [
    ["git", `clone ${repo}.git`],
    ["cd", "EventRelay"],
    [windows ? "npm.cmd" : "npm", "run demo"],
  ];
  const [feedback, setFeedback] = useState<{ line: number; copied: boolean } | null>(null);
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), feedback.copied ? 2000 : 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copyCommand(line: number) {
    try {
      await navigator.clipboard.writeText(commands[line].join(" "));
      setFeedback({ line, copied: true });
    } catch {
      setFeedback({ line, copied: false });
    }
  }
  return (
    <section id="quickstart">
      <div id="publish" className="frame spread">
        <div>
          <h2>Run it locally<span>.</span></h2>
          <p>The demo submits one order twice, checks for a single delivery, then removes its containers, volumes and app image.</p>
          <ul className="requirements">
            <li>Git</li>
            <li>Node.js 24.20+ (24.x)</li>
            <li>Docker running with Compose support for <code>up <span className="whitespace-nowrap">--wait</span> <span className="whitespace-nowrap">--wait-timeout</span></code></li>
          </ul>
        </div>
        <div className="terminal">
          <fieldset className="platforms">
            <legend className="sr-only">Operating system</legend>
            {["macOS", "Windows", "Linux"].map(os => (
              <label key={os}>
                <input type="radio" name="platform" className="sr-only" value={os}
                  checked={platform === os} onChange={() => { setPlatform(os); setFeedback(null); }} />
                <span className={`brand-icon ${os}`} aria-hidden="true" />
                {os}
              </label>
            ))}
          </fieldset>
          <p key={platform} className="shell-hint">Run one line at a time in {windows ? "PowerShell" : platform === "macOS" ? "Terminal" : "your terminal"}.</p>
          <ol>
            {commands.map(([command, args], i) => {
              const copied = feedback?.line === i && feedback.copied;
              return (
                <li key={command}>
                  <code><b>{command}</b> {args.split(/\/(?=\w)/).map((part, index) => (
                    <span key={part}>{index > 0 && <>/<wbr /></>}{part}</span>
                  ))}</code>
                  <button className="copy" onClick={() => copyCommand(i)} data-copied={copied}
                    aria-label={`Copy command ${i + 1}: ${command} ${args}`} title={copied ? "Copied" : "Copy command"}>
                    <svg aria-hidden="true" viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7">
                      {copied ? <path d="m3 10 5 5 9-10" /> : (
                        <><rect x="7" y="7" width="10" height="11" rx="2" /><path d="M4 13H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" /></>
                      )}
                    </svg>
                  </button>
                </li>
              );
            })}
          </ol>
          <span role="status" className={!feedback ? "sr-only" : feedback.copied ? "copy-reply" : "copy-error"}>
            {feedback && (feedback.copied ? <>Copied!<span className="sr-only"> Command {feedback.line + 1}.</span></> : `Copy unavailable. Select command ${feedback.line + 1} and copy it manually.`)}
          </span>
          <noscript>For Windows PowerShell use <code>npm.cmd run demo</code> as the last command.</noscript>
        </div>
        <ExternalLink className="text-link external" href={`${docs}/quickstart.md`}>Full quickstart</ExternalLink>
      </div>
    </section>
  );
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details name="faq" onToggle={async event => {
      const item = event.currentTarget;
      if (!item.open) return;
      // Wait for the row to grow before checking whether the answer fits.
      await Promise.allSettled(item.getAnimations().map(animation => animation.finished));
      if (item.open && item.getBoundingClientRect().bottom > 0) item.scrollIntoView({ block: "nearest" });
    }}>
      <summary>{title}</summary>
      <div className="answer">{children}</div>
    </details>
  );
}

function Questions() {
  return (
    <section id="faq">
      <div className="frame spread">
        <div>
          <h2>Common questions</h2>
          <div className="reader" aria-hidden="true" dangerouslySetInnerHTML={{ __html: reader }} />
        </div>
        <div className="questions" onClick={({ target, currentTarget }) => {
          const question = target instanceof Element && target.closest("summary")?.closest("details");
          if (!question || question.open) return;
          const previous = currentTarget.querySelector<HTMLDetailsElement>("details[open]");
          if (previous) previous.open = false;
        }}>
          <Question title="What’s a webhook?">
            <p>A webhook is an HTTP request one app sends to another when something happens. When a customer places an order, the bookstore can notify its warehouse right away instead of making it check for new orders.</p>
          </Question>
          <Question title="Can I keep the dashboard after the demo?">
            <p>The demo deletes its data when it finishes. For a persistent dashboard, run <code>./bootstrap.sh</code> on Linux or macOS, or <code>.\bootstrap.ps1</code> in Windows PowerShell. Follow the prompts, then sign in at <code>http://127.0.0.1:3000</code>.</p>
          </Question>
          <Question title="Why did I get a 202 but no delivery?">
            <p>A <code>202</code> confirms that EventRelay saved the event. Look up its ID in Events. If there are no deliveries, check that a subscription matched the event type and was enabled when you published. Enabling it later won’t send past events.</p>
          </Question>
          <Question title="Can the same order arrive twice?">
            <p>Yes. If the receiver saves an order but its reply gets lost, EventRelay can retry. Record <code>X-EventRelay-Delivery-Id</code> in the same transaction as the order update. Acknowledge a repeated ID without applying the update again.</p>
          </Question>
          <Question title="Can I send webhooks to my own server?">
            <p>Yes. The operator approves the HTTPS hostname. An owner then proves control of the URL, installs the signing key and activates the endpoint with a signed test. Your server should verify each signature and timestamp before processing the request.</p>
            <ExternalLink className="text-link external" href={`${docs}/receiver-verification.md`}>Connect a receiver</ExternalLink>
          </Question>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("revealed");
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px 8px" });
    document.querySelectorAll(".delivery-intro, .log, .steps li, #walkthrough .spread, #quickstart .spread > div, #architecture, #faq .spread > div, footer .frame")
      .forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div id="top">
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main">
        <div className="sky opening">
          <div className="hero frame">
            <div>
              <h1>Apps snooze.<br /><span>We retry.
                <svg aria-hidden="true" viewBox="0 0 355 26" fill="currentColor">
                  <path d="M3 19C72 1 255-7 344 10Q358 14 349 16C221 9 122 11 9 25Q-1 26 3 19Z"/>
                  <path d="M163 20Q239 10 317 20Q321 22 316 23Q228 18 166 24Z"/>
                </svg>
              </span></h1>
              <p>Self-hosted webhook delivery with signed requests, automatic retries, and a full attempt history for each endpoint.</p>
              <div className="actions flex flex-wrap items-center">
                <a className="primary" href="#quickstart">
                  <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m3 5 7 7-7 7m9-1h9" />
                  </svg>
                  Run locally
                </a>
                <a className="text-link" href="#delivery-guide">How it works</a>
              </div>
            </div>
            <AlleyPals />
          </div>
        </div>
        <Delivery />
        <Walkthrough guide={`${docs}/dashboard.md`} />
        <Quickstart />
        <section id="architecture" className="frame">
          <h2>Inside EventRelay</h2>
          <p>PostgreSQL doubles as the delivery queue. The API saves the event and schedules its deliveries in one transaction, so there’s no separate message broker to run.</p>
          <Architecture />
          <ExternalLink className="text-link external" href={`${docs}/architecture.md`}>Read the full architecture</ExternalLink>
        </section>
        <Questions />
      </main>
      <footer>
        <div className="frame">
          <div className="byline">
            <img src="/wordmark.svg" alt="EventRelay" width="188" height="60" />
            <p>Self-hosted webhook delivery built with TypeScript and PostgreSQL.</p>
            <p className="credit">Built by Rudransh Sharma</p>
          </div>
          <div className="footer-links">
            <nav aria-label="Project resources">
              <strong>Resources</strong>
              <ExternalLink href={`${docs}/api.md`}>API reference</ExternalLink>
              <ExternalLink href={`${docs}/operations.md`}>Operations guide</ExternalLink>
              <ExternalLink href={`${repo}/releases`}>Releases</ExternalLink>
            </nav>
            <nav aria-label="Contact Rudransh">
              <strong>Connect</strong>
              <ExternalLink href="https://github.com/sharma-rudransh"><span className="brand-icon profile" aria-hidden="true" />GitHub profile</ExternalLink>
              <ExternalLink href="https://www.linkedin.com/in/rudransh-sharma-860489338"><span className="brand-icon linkedin" aria-hidden="true" />LinkedIn</ExternalLink>
              <a href="mailto:rudransh.sharma.in@gmail.com"><span className="brand-icon email" aria-hidden="true" />Email</a>
            </nav>
          </div>
          <a className="back" href="#top" aria-label="Back to top" />
        </div>
      </footer>
    </div>
  );
}

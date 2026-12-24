import { useEffect, useState } from "react";
import AlleyPals from "./AlleyPals";
import Architecture from "./Architecture";
import ExternalLink from "./ExternalLink";
import Walkthrough from "./Walkthrough";

const repo = "https://github.com/sharma-rudransh/EventRelay";
const docs = `${repo}/blob/main/docs`;
const release = `${repo}/releases/tag/v1.0.0`;
const commands = [
  ["git", `clone ${repo}.git`],
  ["cd", "EventRelay"],
  ["npm", "run demo"],
];

function Header() {
  useEffect(() => {
    // Vite's client-only page can load before the browser has a fragment target.
    if (import.meta.env.DEV && location.hash && !document.querySelector(":target")) {
      location.replace(location.hash);
    }
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".chapters a"));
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
    window.addEventListener("scroll", markSection, { passive: true });
    window.addEventListener("resize", markSection);
    return () => {
      window.removeEventListener("scroll", markSection);
      window.removeEventListener("resize", markSection);
    };
  }, []);

  return (
    <header>
      <nav aria-label="Project" className="frame flex items-center">
        <a className="brand" href="#top" aria-label="EventRelay home">
          <img src="/wordmark.svg" alt="EventRelay" width="504" height="160" />
        </a>
        <div className="chapters flex items-center">
          <a href="#delivery-guide">How it works</a>
          <a href="#walkthrough">Video</a>
          <a href="#quickstart">Quickstart</a>
          <a href="#architecture">Architecture</a>
          <a href="#faq">FAQ</a>
        </div>
        <ExternalLink className="external" href={`${repo}/tree/main/docs`}>Docs</ExternalLink>
        <ExternalLink href={repo} className="github">GitHub</ExternalLink>
      </nav>
    </header>
  );
}

function Delivery() {
  return (
    <section id="delivery-guide" className="frame">
      <div className="delivery-intro">
        <h2>One event. <span>Many endpoints.</span></h2>
        <p>EventRelay saves your event in PostgreSQL with a delivery for each matching subscription. A <code>202</code> confirms acceptance. Each endpoint still has to respond.</p>
      </div>
      <div className="spread">
        <div className="log">
          <img src="/images/airmail.svg" alt="" width="206" height="132" loading="lazy" />
          <h3>Attempt history</h3>
          <p>Failure Lab example</p>
          <ol>
            <li>
              <span>First attempt</span>
              <strong><code>503</code> Service Unavailable</strong>
            </li>
            <li>
              <span>Automatic retry</span>
              <strong><code>200</code> OK</strong>
            </li>
          </ol>
          <div className="outcome">One delivery, two attempts.</div>
        </div>
        <div>
          <ol className="steps">
            <li>
              <h3>Sign each request</h3>
              <p>A worker signs the payload and timestamp. The receiver can verify the signature and use the delivery ID to spot duplicates.</p>
            </li>
            <li>
              <h3>Retry the delivery that failed</h3>
              <p>A timeout or <code>503</code> can trigger retries for up to two hours. Other endpoints keep going. The dashboard records each attempt and its outcome.</p>
            </li>
            <li>
              <h3>Replay a dead letter</h3>
              <p>A permanent rejection or an expired retry window sends the delivery to the dead-letter inbox. After a fix, an owner can replay eligible deliveries to their original destinations.</p>
            </li>
          </ol>
          <a className="text-link" href="#architecture">See the architecture</a>
        </div>
      </div>
    </section>
  );
}

function Quickstart() {
  const [copy, setCopy] = useState("Copy commands");
  useEffect(() => {
    if (copy !== "Copied") return;
    const timer = setTimeout(() => setCopy("Copy commands"), 2200);
    return () => clearTimeout(timer);
  }, [copy]);
  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(commands.map(parts => parts.join(" ")).join("\n"));
      setCopy("Copied");
    } catch {
      setCopy("Select the commands to copy");
    }
  }
  return (
    <section id="quickstart">
      <div className="frame spread">
        <div>
          <h2>Run it locally<span>.</span></h2>
          <p>The demo publishes a test order twice, checks for one delivery, then removes its containers, volumes and app image.</p>
          <ul className="requirements">
            <li>Node.js 24.20+ (24.x)</li>
            <li>Docker running with Compose support for <code>up --wait <span className="whitespace-nowrap">--wait-timeout</span></code></li>
          </ul>
          <ExternalLink className="text-link external" href={`${docs}/quickstart.md`}>Full quickstart</ExternalLink>
        </div>
        <div>
          <div className="terminal">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <b>Terminal</b>
              <button className="copy" onClick={copyCommands} aria-live="polite">
                <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7">
                  {copy === "Copied" ? <path d="m3 10 5 5 9-10" /> : (
                    <><rect x="7" y="7" width="10" height="11" rx="2" /><path d="M4 13H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" /></>
                  )}
                </svg>
                {copy}
              </button>
            </div>
            <pre><code>{commands.map(([command, args], i) => (
              <span key={command}>{i > 0 && "\n"}<b>{command}</b> {args}</span>
            ))}</code></pre>
          </div>
          <p className="powershell">In PowerShell, use <code>npm.cmd run demo</code> for the last line.</p>
        </div>
        <div className="results">
          <h3>What a successful run prints</h3>
          <dl>
            <div><dt><code>publish HTTP 202</code></dt><dd>EventRelay saved the order event.</dd></div>
            <div><dt><code>same-key retry HTTP 200</code></dt><dd>The second publish returned the same event ID.</dd></div>
            <div><dt><code>receiver HTTP 200</code></dt><dd>The test receiver acknowledged the delivery.</dd></div>
          </dl>
          <Publish />
        </div>
      </div>
    </section>
  );
}

function Publish() {
  return (
    <details>
      <summary>Publish an event with the API</summary>
      <div className="spread" id="publish">
        <div>
          <p>To try your own requests, follow the <ExternalLink href={`${repo}#run-locally`}>persistent setup</ExternalLink>. Enable an <code>order.created</code> subscription and set <code>EVENTRELAY_PUBLISH_KEY</code> in your shell to a key with <code>events:publish</code> access.</p>
          <p>From the EventRelay checkout, run this example twice. The first request returns <code>202</code>. The second returns <code>200</code> with the original event ID.</p>
          <pre><code>node examples/publish.mjs order-42-created-v1</code></pre>
          <ExternalLink className="text-link external" href={`${docs}/api.md`}>API reference</ExternalLink>
        </div>
        <div className="request">
          <h3><code>POST</code> <code>/v1/events</code></h3>
          <pre><code>{`Idempotency-Key: order-42-created-v1
Content-Type: application/json

{
  "type": "order.created",
  "data": {
    "orderId": "order-42"
  }
}`}</code></pre>
          <p>The example script adds your bearer token. Keep it out of the JSON body and your source files.</p>
        </div>
      </div>
    </details>
  );
}

function Questions() {
  return (
    <section id="faq">
      <div className="frame spread">
        <div>
          <h2>Common questions</h2>
          <img src="/images/willow.svg" alt="" width="640" height="410" loading="lazy" />
        </div>
        <div className="questions" onClick={({ target, currentTarget }) => {
          const question = target instanceof Element && target.closest("summary")?.closest("details");
          if (!question || question.open) return;
          const previous = currentTarget.querySelector<HTMLDetailsElement>("details[open]");
          if (previous) previous.open = false;
          // Wait for the browser to expand the answer before measuring what fits.
          requestAnimationFrame(() => question.scrollIntoView({ block: "nearest", behavior: "instant" }));
        }}>
          <details name="faq">
            <summary>What’s a webhook?</summary>
            <p>It’s an HTTP request one app sends to another when something happens. For example, a bookstore can tell its warehouse about a new order without the warehouse repeatedly checking for orders.</p>
          </details>
          <details name="faq">
            <summary>What does EventRelay add?</summary>
            <p>Your app publishes once. EventRelay handles signing, sending and retrying for each subscribed endpoint. An event describes what happened, a delivery belongs to one subscription, and an attempt is one try at that delivery.</p>
          </details>
          <details name="faq">
            <summary>Can I keep the dashboard after the demo?</summary>
            <p>The demo cleans up automatically. To keep a local account and delivery history, run <code>./bootstrap.sh</code> on Linux or macOS, or <code>.\bootstrap.ps1</code> in Windows PowerShell. Follow the prompts, then sign in at <code>http://127.0.0.1:3000</code>.</p>
          </details>
          <details name="faq">
            <summary>Why did I get a 202 but no delivery?</summary>
            <p>The API accepts events even if no subscription matches. In Events, look up the event ID. If there are no deliveries, check that the subscription matched the event type and was enabled when you published. Enabling it later won’t send past events.</p>
          </details>
          <details name="faq">
            <summary>Can the same order arrive twice?</summary>
            <p>Yes. If the receiver saves an order but its reply gets lost, EventRelay can retry. Record <code>X-EventRelay-Delivery-Id</code> in the same transaction as the order update. Acknowledge a repeated ID without applying the update again.</p>
            <p>Publishing has a separate safeguard. While the event is retained, the same organization, idempotency key and payload return the original event ID. Changing the payload under that key returns <code>409</code>.</p>
          </details>
          <details name="faq">
            <summary>Which failures trigger a retry?</summary>
            <p>Timeouts, connection errors, <code>408</code>, <code>425</code>, <code>429</code> and <code>5xx</code> responses can trigger retries. The first wait is normally half a second to one second. Later waits grow, and new attempts must start within two hours.</p>
            <ExternalLink className="text-link external" href={`${docs}/operations.md#retries-and-dead-letters`}>Retry policy</ExternalLink>
          </details>
          <details name="faq">
            <summary>How do I recover a failed delivery?</summary>
            <p>A permanent rejection such as <code>410</code> stops automatic retries. Fix the receiver first. In the dashboard, open Inbox, select the dead letter and replay it as an owner. The replay keeps the original destination and delivery ID.</p>
          </details>
          <details name="faq">
            <summary>Can I send webhooks to my own server?</summary>
            <p>Yes. The operator approves the HTTPS hostname. An owner then proves control of the URL, installs the signing key and activates the endpoint with a signed test. Your server should verify each signature and timestamp before processing the request.</p>
            <ExternalLink className="text-link external" href={`${docs}/receiver-verification.md`}>Connect a receiver</ExternalLink>
          </details>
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
    document.querySelectorAll(".delivery-intro, .log, .steps li, #walkthrough, #quickstart .spread > div, #architecture, #faq .spread > div, footer .frame")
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
          <p>Workers claim due deliveries and record each attempt in PostgreSQL. If receiver B times out, a worker can retry B without sending another request to A.</p>
          <ExternalLink className="text-link external" href={`${docs}/architecture.md`}>Read the full architecture</ExternalLink>
        </section>
        <Questions />
      </main>
      <footer>
        <div className="frame">
          <div className="byline">
            <img src="/wordmark.svg" alt="EventRelay" width="188" height="60" />
            <p>Self-hosted webhook delivery built with TypeScript and PostgreSQL.</p>
            <ExternalLink className="credit" href="https://github.com/sharma-rudransh">Built by Rudransh Sharma</ExternalLink>
          </div>
          <nav aria-label="Guides">
            <strong>Guides</strong>
            <ExternalLink href={`${docs}/quickstart.md`}>Quickstart</ExternalLink>
            <ExternalLink href={`${docs}/dashboard.md`}>Dashboard</ExternalLink>
            <ExternalLink href={`${docs}/api.md`}>API guide</ExternalLink>
          </nav>
          <nav aria-label="Project resources">
            <strong>Project</strong>
            <ExternalLink href={repo}>Source code</ExternalLink>
            <ExternalLink href={`${docs}/architecture.md`}>Architecture</ExternalLink>
            <ExternalLink href={release}>Release v1.0.0</ExternalLink>
          </nav>
          <a className="back" href="#top" aria-label="Back to top" />
        </div>
      </footer>
    </div>
  );
}

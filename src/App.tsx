import { useState } from "react";
import AlleyPals from "./AlleyPals";
import Walkthrough from "./Walkthrough";

const repo = "https://github.com/sharma-rudransh/EventRelay";
const docs = `${repo}/blob/main/docs`;
const release = `${repo}/releases/tag/v1.0.0`;
const commands = `git clone ${repo}.git
cd EventRelay
npm run demo`;

function Header() {
  return (
    <header id="top" className="frame flex items-center justify-between">
      <img className="brand" src="/wordmark.svg" alt="EventRelay" width="504" height="160" />
      <nav aria-label="Project" className="flex items-center">
        <a className="release" href={release}>Release v1.0.0</a>
        <a className="tour-link" href="#walkthrough">Walkthrough</a>
        <a href={`${repo}/tree/main/docs`}>Docs</a>
        <a href={repo} className="github inline-flex items-center justify-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
            <path d="M12 1a11.2 11.2 0 0 0-3.54 21.82c.56.1.76-.24.76-.54v-2.1c-3.12.68-3.78-1.33-3.78-1.33-.51-1.29-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.71 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.49-.28-5.11-1.24-5.11-5.54 0-1.22.44-2.22 1.16-3-.12-.29-.5-1.43.11-2.97 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.62 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.54.23 2.68.12 2.97.72.78 1.15 1.78 1.15 3 0 4.31-2.63 5.25-5.13 5.53.41.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 1Z" />
          </svg>
          GitHub
        </a>
      </nav>
    </header>
  );
}

function Delivery() {
  return (
    <section id="delivery-guide" className="paper">
      <div className="frame spread">
        <div>
          <h2>One event.<br />Many endpoints.</h2>
          <p>Publish an event once. EventRelay saves it in PostgreSQL with a delivery for each matching subscription. A <code>202</code> confirms acceptance. Each endpoint still has to respond.</p>
          <a className="text-link" href={`${docs}/architecture.md`}>Read the architecture</a>
        </div>
        <ol className="steps">
          <li>
            <h3>Sign each request</h3>
            <p>A worker signs the payload and timestamp. The receiver can check the signature and use the delivery ID to avoid processing a repeat request twice.</p>
          </li>
          <li>
            <h3>Retry the delivery that failed</h3>
            <p>A timeout or <code>503</code> can trigger retries for up to two hours. Other endpoints keep going. The dashboard shows when each attempt ran and how it ended.</p>
          </li>
          <li>
            <h3>Replay a dead letter</h3>
            <p>A permanent rejection or an expired retry window sends the delivery to the dead-letter inbox. After a fix, an owner can replay an eligible delivery to its original destination.</p>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Quickstart() {
  const [copy, setCopy] = useState("Copy commands");
  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(commands);
      setCopy("Copied");
    } catch {
      setCopy("Select the commands to copy");
    }
  }
  return (
    <section id="quickstart">
      <div className="frame spread">
        <div>
          <h2>Run it locally.</h2>
          <p>Use Node.js 24.20 or later in the 24.x line and start Docker. Check that Docker Compose supports <code>up --wait --wait-timeout</code>.</p>
          <p>The demo publishes a test order twice, checks for one delivery, then removes its containers, volumes and app image.</p>
          <a className="text-link" href={`${docs}/quickstart.md`}>Full quickstart</a>
        </div>
        <div>
          <div className="terminal">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <b>Terminal</b>
              <button className="copy" onClick={copyCommands} aria-live="polite">{copy}</button>
            </div>
            <pre><code>{commands}</code></pre>
          </div>
          <p className="powershell">In PowerShell, use <code>npm.cmd run demo</code> for the last line.</p>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main">
        <div className="hero frame">
          <div>
            <h1>Apps snooze.<br />We retry.</h1>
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
        <Delivery />
        <Walkthrough guide={`${docs}/dashboard.md`} />
        <Quickstart />
      </main>
      <footer className="frame flex flex-wrap items-center justify-between">
        <a href="#top" aria-label="EventRelay, back to top">
          <img src="/wordmark.svg" alt="" width="153" height="49" />
        </a>
        <nav className="flex flex-wrap items-center" aria-label="Resources">
          <a href={`${docs}/api.md`}>API guide</a>
          <a href={release}>Release v1.0.0</a>
          <a href={repo}>GitHub</a>
        </nav>
      </footer>
    </>
  );
}

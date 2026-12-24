import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({ mode: "production", server: { middlewareMode: true, hmr: false, watch: null } });
try {
  const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
  const html = await readFile("dist/index.html", "utf8");
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error("Missing React root");
  const content = renderToString(createElement(App));
  if (content.includes("<iframe")) throw new Error("The walkthrough must load only after a click");
  for (const [, id] of content.matchAll(/href="#([^"]+)"/g)) {
    if (!content.includes(`id="${id}"`)) throw new Error(`Missing anchor: #${id}`);
  }
  await writeFile("dist/index.html", html.replace(root, () => `<div id="root">${content}</div>`));
  const notices = await Promise.all(["react", "react-dom", "scheduler", "tailwindcss", "vite"].map(async name => {
    const file = name === "vite" ? "LICENSE.md" : "LICENSE";
    const text = await readFile(`node_modules/${name}/${file}`, "utf8");
    return `${name}\n\n${text.split(/\r?\n# /)[0].trim()}`;
  }));
  await writeFile("dist/THIRD-PARTY-NOTICES.txt", notices.join("\n\n") + "\n");
} finally {
  await vite.close();
}

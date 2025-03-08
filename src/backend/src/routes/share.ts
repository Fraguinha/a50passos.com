import express, { Request } from "express";
import { findHouseById, House } from "../models/house.js";

const router = express.Router();

const FRONTEND_URL = process.env.FRONTEND_URL || "http://frontend:8080";
const SHELL_TTL_MS = 60_000;
const SHELL_TIMEOUT_MS = 5_000;
const DESCRIPTION_LENGTH = 160;

const REPLACED_TAGS = /[ \t]*<(?:title\b[^>]*>[\s\S]*?<\/title>|meta\b[^>]*\b(?:name|property)=["'](?:description|og:[^"']*|twitter:[^"']*)["'][^>]*>|link\b[^>]*\brel=["']canonical["'][^>]*>)[ \t]*\r?\n?/gi;

let shell: { html: string; expires: number } | undefined;
let pendingShell: Promise<string> | undefined;

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const loadShell = (): Promise<string> => {
  if (shell && shell.expires > Date.now()) return Promise.resolve(shell.html);
  pendingShell ??= fetch(`${FRONTEND_URL.replace(/\/+$/, "")}/`, { signal: AbortSignal.timeout(SHELL_TIMEOUT_MS) })
    .then(async (response) => {
      if (!response.ok) throw new Error(`Frontend responded with ${response.status}`);
      const html = await response.text();
      shell = { html, expires: Date.now() + SHELL_TTL_MS };
      return html;
    })
    .finally(() => {
      pendingShell = undefined;
    });
  return pendingShell;
};

const summarize = (text: string): string => {
  const chars = Array.from(text.replace(/\s+/g, " ").trim());
  return chars.length > DESCRIPTION_LENGTH
    ? `${chars.slice(0, DESCRIPTION_LENGTH - 1).join("").trimEnd()}…`
    : chars.join("");
};

const houseTags = (house: House, req: Request): string[] => {
  const base = process.env.NODE_ENV === "production" ? "https://a50passos.com" : `http://${req.get("host") ?? "localhost"}`;
  const id = encodeURIComponent(house.id);
  const url = `${base}/house/${id}`;
  const title = `${house.title} | a50passos`;
  const description = summarize(house.description) || summarize(`${house.title} - ${house.address}`);
  const meta = (attribute: string, name: string, content: string): string =>
    `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`;

  return [
    `<title>${escapeHtml(title)}</title>`,
    meta("name", "description", description),
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "a50passos"),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", url),
    ...(house.photos > 0
      ? [meta("property", "og:image", `${base}/api/images/house/${id}/1?size=card&v=${house.updated_at.getTime()}`)]
      : []),
    meta("property", "og:locale", "pt_PT"),
    meta("name", "twitter:card", "summary_large_image"),
  ];
};

router.get("/house/:id", async (req, res) => {
  let html: string;
  try {
    html = await loadShell();
  } catch (error) {
    console.error("Failed to load frontend shell:", error);
    res.status(502).json({ error: "Failed to load page" });
    return;
  }

  const house = await findHouseById(req.params.id);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  if (!house) {
    res.status(404).send(html);
    return;
  }

  const tags = houseTags(house, req);
  res.send(html.replace(REPLACED_TAGS, "").replace(/[ \t]*<\/head>/i, () => `    ${tags.join("\n    ")}\n  </head>`));
});

export default router;

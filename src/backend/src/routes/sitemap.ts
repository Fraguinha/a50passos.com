import express from "express";
import { findHouseIds } from "../models/house.js";

const router = express.Router();

const BASE = "https://a50passos.com";

router.get("/sitemap.xml", async (_req, res) => {
  const ids = await findHouseIds();
  const staticUrls = [
    { loc: "/", priority: "1.0" },
    { loc: "/catalog/0", priority: "0.9" },
    { loc: "/catalog/rooms/0", priority: "0.9" },
    { loc: "/catalog/apartments/0", priority: "0.9" },
  ];
  const houseUrls = ids.map((id) => ({ loc: `/house/${encodeURIComponent(id)}`, priority: "0.8" }));
  const urls = [...staticUrls, ...houseUrls];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url>\n    <loc>${BASE}${u.loc.replaceAll("'", "%27")}</loc>\n    <priority>${u.priority}</priority>\n  </url>`).join("\n")}\n</urlset>`;
  res.setHeader("Content-Type", "application/xml");
  res.send(xml);
});

export default router;

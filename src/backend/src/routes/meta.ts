import express from "express";
import { parseNonNegativeInteger } from "../lib/validation.js";
import authenticator from "../middlewares/authentication.js";
import rateLimiter from "../middlewares/rateLimiter.js";
import { findManaged, updateManaged } from "../models/meta.js";

const router = express.Router();

router.get("/meta", async (_req, res) => {
  res.json({ managed: await findManaged() });
});

router.put("/meta", rateLimiter, authenticator, async (req, res) => {
  const managed = parseNonNegativeInteger(req.body?.managed);
  if (managed === null) {
    res.status(400).json({ error: "Invalid managed" });
    return;
  }
  res.json({ managed: await updateManaged(managed) });
});

export default router;

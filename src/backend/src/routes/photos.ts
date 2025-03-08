import express from "express";
import { deleteObjects, uploadTemporaryPhotos } from "../lib/houseImages.js";
import authenticator from "../middlewares/authentication.js";
import rateLimiter from "../middlewares/rateLimiter.js";
import uploader from "../middlewares/uploader.js";
import {
  countTemporaryPhotos,
  createTemporaryPhotos,
  deleteAllTemporaryPhotos,
} from "../models/temporaryPhoto.js";

const router = express.Router();

router.get("/photos", authenticator, async (_req, res) => {
  res.json({ count: await countTemporaryPhotos() });
});

router.post("/photos", rateLimiter, authenticator, uploader.array("photos", 50), async (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    res.status(400).json({ error: "No photos uploaded" });
    return;
  }

  let keys: string[];
  try {
    keys = await uploadTemporaryPhotos(files);
  } catch (error) {
    console.error("Failed to upload photos:", error);
    res.status(500).json({ error: "Failed to upload photos" });
    return;
  }

  try {
    await createTemporaryPhotos(keys);
  } catch (error) {
    await deleteObjects(keys);
    throw error;
  }

  res.status(201).json({ count: await countTemporaryPhotos() });
});

router.delete("/photos", rateLimiter, authenticator, async (_req, res) => {
  const keys = await deleteAllTemporaryPhotos();
  await deleteObjects(keys);
  res.json({ count: 0 });
});

export default router;

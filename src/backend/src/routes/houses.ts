import express from "express";
import pg from "pg";
import { copyToHouseImages, deleteObjects } from "../lib/houseImages.js";
import database from "../lib/setup/database.js";
import { parseNonNegativeInteger } from "../lib/validation.js";
import authenticator from "../middlewares/authentication.js";
import rateLimiter from "../middlewares/rateLimiter.js";
import {
  countHouses,
  createHouse,
  deleteHouse,
  findHouseById,
  findHouses,
  houseExists,
  HouseType,
  HouseUpdate,
  toggleHouse,
  updateHouse,
} from "../models/house.js";
import { deleteTemporaryPhotos, lockTemporaryPhotos } from "../models/temporaryPhoto.js";

const router = express.Router();

const PAGE_SIZE = 9;

const houseTypes: Record<string, HouseType> = { room: 1, apartment: 2 };

const booleanFields = ["suite", "elevator", "dinningroom", "balcony", "gardin"] as const;

const parseHouseType = (value: unknown): HouseType | null => {
  const type = parseNonNegativeInteger(value);
  return type === 1 || type === 2 ? type : null;
};

const parseHouseFields = (body: Record<string, unknown>): { fields: HouseUpdate } | { error: string } => {
  const fields: HouseUpdate = {};

  for (const key of ["title", "address"] as const) {
    const value = body[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || !value.trim()) return { error: `Invalid ${key}` };
    fields[key] = value;
  }

  for (const key of ["description", "tip"] as const) {
    const value = body[key];
    if (value === undefined) continue;
    if (typeof value !== "string") return { error: `Invalid ${key}` };
    fields[key] = value;
  }

  if (body.wc !== undefined) {
    const wc = parseNonNegativeInteger(body.wc);
    if (wc === null) return { error: "Invalid wc" };
    fields.wc = wc;
  }

  for (const key of booleanFields) {
    const value = body[key];
    if (value === undefined) continue;
    if (typeof value !== "boolean") return { error: `Invalid ${key}` };
    fields[key] = value;
  }

  return { fields };
};

const isUniqueViolation = (error: unknown): boolean =>
  error instanceof pg.DatabaseError && error.code === "23505";

router.get("/houses", async (req, res) => {
  const { type, page: rawPage } = req.query;
  let houseType: HouseType | undefined;
  if (type !== undefined) {
    if (typeof type !== "string" || !Object.hasOwn(houseTypes, type)) {
      res.status(400).json({ error: "Invalid type" });
      return;
    }
    houseType = houseTypes[type];
  }

  const page = rawPage === undefined ? 0 : parseNonNegativeInteger(rawPage);
  if (page === null) {
    res.status(404).json({ error: "Page not found" });
    return;
  }

  const [houses, count] = await Promise.all([
    findHouses(houseType, PAGE_SIZE, page * PAGE_SIZE),
    countHouses(houseType),
  ]);
  const pages = Math.ceil(count / PAGE_SIZE);
  if (page > pages) {
    res.status(404).json({ error: "Page not found" });
    return;
  }

  res.json({ houses, page, pages });
});

router.get("/houses/:id", async (req, res) => {
  const house = await findHouseById(req.params.id);
  if (!house) {
    res.status(404).json({ error: "House not found" });
    return;
  }
  res.json(house);
});

router.post("/houses", rateLimiter, authenticator, async (req, res) => {
  const body: Record<string, unknown> = req.body ?? {};

  const parsed = parseHouseFields(body);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  const { fields } = parsed;

  const type = parseHouseType(body.type);
  if (type === null) {
    res.status(400).json({ error: "Invalid type" });
    return;
  }
  for (const key of ["title", "address", "wc"] as const) {
    if (fields[key] === undefined) {
      res.status(400).json({ error: `Missing required field: ${key}` });
      return;
    }
  }

  if (body.id !== undefined && body.id !== null && typeof body.id !== "string") {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const id = body.id?.trim() || Date.now().toString();

  if (await houseExists(id)) {
    res.status(409).json({ error: "House already exists" });
    return;
  }

  const client = await database.getPool().connect();
  let imageKeys: string[] = [];
  let temporaryKeys: string[] = [];
  try {
    await client.query("BEGIN");
    const photos = await lockTemporaryPhotos(client);
    if (photos.length === 0) {
      await client.query("ROLLBACK");
      res.status(400).json({ error: "No temporary photos" });
      return;
    }

    imageKeys = await copyToHouseImages(photos.map((photo) => photo.key));
    const house = await createHouse(
      {
        id,
        type,
        title: fields.title!,
        address: fields.address!,
        description: fields.description ?? "",
        tip: fields.tip ?? "",
        wc: fields.wc!,
        suite: fields.suite ?? false,
        elevator: fields.elevator ?? false,
        dinningroom: fields.dinningroom ?? false,
        balcony: fields.balcony ?? false,
        gardin: fields.gardin ?? false,
        images: imageKeys,
      },
      client
    );
    await deleteTemporaryPhotos(photos.map((photo) => photo.id), client);
    await client.query("COMMIT");
    temporaryKeys = photos.map((photo) => photo.key);
    res.status(201).json(house);
  } catch (error) {
    await client.query("ROLLBACK").catch((rollbackError) => console.error("Rollback failed:", rollbackError));
    await deleteObjects(imageKeys);
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: "House already exists" });
      return;
    }
    throw error;
  } finally {
    client.release();
  }

  await deleteObjects(temporaryKeys);
});

router.patch<{ id: string }>("/houses/:id", rateLimiter, authenticator, async (req, res) => {
  const parsed = parseHouseFields(req.body ?? {});
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const house = await updateHouse(req.params.id, parsed.fields);
  if (!house) {
    res.status(404).json({ error: "House not found" });
    return;
  }
  res.json(house);
});

router.post<{ id: string }>("/houses/:id/toggle", rateLimiter, authenticator, async (req, res) => {
  const house = await toggleHouse(req.params.id);
  if (!house) {
    res.status(404).json({ error: "House not found" });
    return;
  }
  res.json(house);
});

router.delete<{ id: string }>("/houses/:id", rateLimiter, authenticator, async (req, res) => {
  const images = await deleteHouse(req.params.id);
  if (!images) {
    res.status(404).json({ error: "House not found" });
    return;
  }
  await deleteObjects(images);
  res.status(204).end();
});

export default router;

import express, { Request, Response } from "express";
import pg from "pg";
import { deleteHouseImages, uploadHouseImages } from "../lib/houseImages.js";
import { parseNonNegativeInteger } from "../lib/validation.js";
import authenticator from "../middlewares/authentication.js";
import rateLimiter from "../middlewares/rateLimiter.js";
import uploader, { removeUploads } from "../middlewares/uploader.js";
import {
  countHouses,
  createHouse,
  deleteHouse,
  findHouseById,
  findHouseImages,
  findHouses,
  houseExists,
  HouseType,
  HouseUpdate,
  replaceHouseImages,
  toggleHouse,
  updateHouse,
} from "../models/house.js";

const router = express.Router();

const PAGE_SIZE = 9;

const houseTypes: Record<string, HouseType> = { room: 1, apartment: 2 };

const booleanFields = ["suite", "elevator", "dinningroom", "balcony", "gardin"] as const;

interface PhotoSlot {
  source: "existing" | "new";
  index: number;
}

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

const parsePhotoOrder = (value: unknown, existing: number, uploaded: number): PhotoSlot[] | null => {
  if (typeof value !== "string") return null;
  let order: unknown;
  try {
    order = JSON.parse(value);
  } catch {
    return null;
  }
  if (!Array.isArray(order) || order.length === 0) return null;

  const seen = new Set<string>();
  const slots: PhotoSlot[] = [];
  for (const item of order) {
    if (typeof item !== "object" || item === null) return null;
    const entries = Object.entries(item);
    if (entries.length !== 1) return null;
    const [source, raw] = entries[0]!;
    if (source !== "existing" && source !== "new") return null;
    const index = typeof raw === "number" ? parseNonNegativeInteger(raw) : null;
    if (index === null) return null;
    if (source === "existing" ? index < 1 || index > existing : index >= uploaded) return null;
    if (seen.has(`${source}:${index}`)) return null;
    seen.add(`${source}:${index}`);
    slots.push({ source, index });
  }
  return slots;
};

const isUniqueViolation = (error: unknown): boolean =>
  error instanceof pg.DatabaseError && error.code === "23505";

router.get("/houses", async (req, res) => {
  const { type, page: rawPage, rented: rawRented } = req.query;
  let houseType: HouseType | undefined;
  if (type !== undefined) {
    if (typeof type !== "string" || !Object.hasOwn(houseTypes, type)) {
      res.status(400).json({ error: "Invalid type" });
      return;
    }
    houseType = houseTypes[type];
  }

  if (rawRented !== undefined && rawRented !== "0" && rawRented !== "1") {
    res.status(400).json({ error: "Invalid rented" });
    return;
  }
  const rented = rawRented !== "0";

  const page = rawPage === undefined ? 0 : parseNonNegativeInteger(rawPage);
  if (page === null) {
    res.status(404).json({ error: "Page not found" });
    return;
  }

  const [houses, counts] = await Promise.all([
    findHouses(houseType, rented, PAGE_SIZE, page * PAGE_SIZE),
    countHouses(houseType, rented),
  ]);
  const pages = Math.ceil(counts.total / PAGE_SIZE);
  if (page > pages) {
    res.status(404).json({ error: "Page not found" });
    return;
  }

  res.json({ houses, page, pages, total: counts.total, available: counts.available });
});

router.get("/houses/:id", async (req, res) => {
  const house = await findHouseById(req.params.id);
  if (!house) {
    res.status(404).json({ error: "House not found" });
    return;
  }
  res.json(house);
});

const createHouseFromUpload = async (req: Request, res: Response, files: Express.Multer.File[]): Promise<void> => {
  const body: Record<string, unknown> = { ...req.body };
  for (const key of booleanFields) {
    if (body[key] === "true" || body[key] === "false") body[key] = body[key] === "true";
  }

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

  if (files.length === 0) {
    res.status(400).json({ error: "No photos uploaded" });
    return;
  }

  if (await houseExists(id)) {
    res.status(409).json({ error: "House already exists" });
    return;
  }

  const images = await uploadHouseImages(files);
  try {
    const house = await createHouse({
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
      images,
    });
    res.status(201).json(house);
  } catch (error) {
    await deleteHouseImages(images);
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: "House already exists" });
      return;
    }
    throw error;
  }
};

router.post("/houses", rateLimiter, authenticator, uploader.array("photos", 50), async (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  try {
    await createHouseFromUpload(req, res, files);
  } finally {
    await removeUploads(files);
  }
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

const replacePhotosFromUpload = async (
  req: Request<{ id: string }>,
  res: Response,
  files: Express.Multer.File[]
): Promise<void> => {
  const current = await findHouseImages(req.params.id);
  if (!current) {
    res.status(404).json({ error: "House not found" });
    return;
  }

  const order = parsePhotoOrder(req.body?.order, current.length, files.length);
  if (!order) {
    res.status(400).json({ error: "Invalid order" });
    return;
  }

  const fileIndexes = order.flatMap((slot) => (slot.source === "new" ? [slot.index] : []));
  const uploaded = await uploadHouseImages(fileIndexes.map((index) => files[index]!));
  const uploadedKeys = new Map(fileIndexes.map((index, position) => [index, uploaded[position]!]));
  const images = order.map((slot) =>
    slot.source === "existing" ? current[slot.index - 1]! : uploadedKeys.get(slot.index)!
  );

  let house;
  try {
    house = await replaceHouseImages(req.params.id, current, images);
  } catch (error) {
    await deleteHouseImages(uploaded);
    throw error;
  }
  if (!house) {
    await deleteHouseImages(uploaded);
    if (await houseExists(req.params.id)) {
      res.status(409).json({ error: "Photos changed, try again" });
    } else {
      res.status(404).json({ error: "House not found" });
    }
    return;
  }

  const kept = new Set(images);
  await deleteHouseImages(current.filter((key) => !kept.has(key)));
  res.json(house);
};

router.put<{ id: string }>(
  "/houses/:id/photos",
  rateLimiter,
  authenticator,
  uploader.array("photos", 50),
  async (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    try {
      await replacePhotosFromUpload(req, res, files);
    } finally {
      await removeUploads(files);
    }
  }
);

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
  await deleteHouseImages(images);
  res.status(204).end();
});

export default router;

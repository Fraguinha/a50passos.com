import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import crypto from "crypto";
import sharp from "sharp";
import { UnsupportedFileError } from "../middlewares/uploader.js";
import s3Config from "./setup/s3.js";

const UPLOAD_DEADLINE_PER_PHOTO_MS = 30_000;
const VARIANT_DEADLINE_MS = 60_000;
const CLEANUP_DEADLINE_MS = 10_000;

const { s3, bucket } = s3Config;

export const imageSizes = { card: 720, thumb: 320 } as const;

export type ImageSize = keyof typeof imageSizes;

const sizes = Object.keys(imageSizes) as ImageSize[];

const forEachConcurrent = async (
  count: number,
  concurrency: number,
  deadlineMs: number,
  task: (index: number, signal: AbortSignal) => Promise<void>
): Promise<void> => {
  if (count === 0) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("S3 operation timed out")), deadlineMs);
  let nextIndex = 0;

  const worker = async (): Promise<void> => {
    try {
      while (nextIndex < count) {
        controller.signal.throwIfAborted();
        await task(nextIndex++, controller.signal);
      }
    } catch (error) {
      if (!controller.signal.aborted) controller.abort(error);
      throw controller.signal.reason;
    }
  };

  try {
    const results = await Promise.allSettled(
      Array.from({ length: Math.min(concurrency, count) }, () => worker())
    );
    const failure = results.find((result) => result.status === "rejected");
    if (failure) throw failure.reason;
  } finally {
    clearTimeout(timer);
  }
};

export const variantKey = (key: string, size: ImageSize): string =>
  `${key.replace(/\.webp$/, "")}-${size}.webp`;

const resizeVariant = (original: Buffer | Uint8Array, size: ImageSize): Promise<Buffer> =>
  sharp(original)
    .resize({ width: imageSizes[size], withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

const putObject = async (key: string, body: Buffer, signal: AbortSignal): Promise<void> => {
  await s3.send(
    new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: "image/webp" }),
    { abortSignal: signal }
  );
};

export const deleteObjects = async (keys: readonly string[]): Promise<void> => {
  try {
    await forEachConcurrent(keys.length, 16, CLEANUP_DEADLINE_MS, async (index, signal) => {
      try {
        await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: keys[index] }), { abortSignal: signal });
      } catch (error) {
        if (signal.aborted) throw error;
        console.error(`Failed to delete ${keys[index]}:`, error);
      }
    });
  } catch (error) {
    console.error("Failed to delete objects:", error);
  }
};

export const deleteHouseImages = async (keys: readonly string[]): Promise<void> => {
  await deleteObjects(keys.flatMap((key) => [key, ...sizes.map((size) => variantKey(key, size))]));
};

export const uploadHouseImages = async (files: readonly Express.Multer.File[]): Promise<string[]> => {
  const keys = Array.from({ length: files.length }, () => `houses/${crypto.randomUUID()}.webp`);
  try {
    await forEachConcurrent(files.length, 1, files.length * UPLOAD_DEADLINE_PER_PHOTO_MS, async (index, signal) => {
      const key = keys[index]!;
      const original = await sharp(files[index]!.path)
        .rotate()
        .resize({ width: 1350, height: 1080 })
        .webp({ quality: 80 })
        .toBuffer()
        .catch(() => {
          throw new UnsupportedFileError("Only image files are allowed");
        });
      signal.throwIfAborted();
      await putObject(key, original, signal);
      for (const size of sizes) {
        const variant = await resizeVariant(original, size);
        signal.throwIfAborted();
        await putObject(variantKey(key, size), variant, signal);
      }
    });
  } catch (error) {
    await deleteHouseImages(keys);
    throw error;
  }
  return keys;
};

const pendingVariants = new Map<string, Promise<void>>();

const generateVariant = async (key: string, size: ImageSize, target: string): Promise<void> => {
  const signal = AbortSignal.timeout(VARIANT_DEADLINE_MS);
  const response = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }), { abortSignal: signal });
  if (!response.Body) throw new Error(`Empty body for ${key}`);
  const original = await response.Body.transformToByteArray();
  await putObject(target, await resizeVariant(original, size), signal);
};

export const createVariant = (key: string, size: ImageSize): Promise<void> => {
  const target = variantKey(key, size);
  let pending = pendingVariants.get(target);
  if (!pending) {
    pending = generateVariant(key, size, target).finally(() => pendingVariants.delete(target));
    pendingVariants.set(target, pending);
  }
  return pending;
};

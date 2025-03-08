import { CopyObjectCommand, DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import crypto from "crypto";
import sharp from "sharp";
import s3Config from "./setup/s3.js";

const UPLOAD_DEADLINE_MS = 120_000;
const COPY_DEADLINE_MS = 60_000;
const CLEANUP_DEADLINE_MS = 10_000;

const { s3, bucket } = s3Config;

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

const newKeys = (prefix: string, count: number): string[] =>
  Array.from({ length: count }, () => `${prefix}/${crypto.randomUUID()}.webp`);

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

export const uploadTemporaryPhotos = async (files: readonly Express.Multer.File[]): Promise<string[]> => {
  const keys = newKeys("temporary", files.length);
  try {
    await forEachConcurrent(files.length, 2, UPLOAD_DEADLINE_MS, async (index, signal) => {
      const body = await sharp(files[index]!.buffer)
        .resize({ width: 1350, height: 1080 })
        .rotate(90)
        .webp({ quality: 80 })
        .toBuffer();
      await s3.send(
        new PutObjectCommand({ Bucket: bucket, Key: keys[index], Body: body, ContentType: "image/webp" }),
        { abortSignal: signal }
      );
    });
  } catch (error) {
    await deleteObjects(keys);
    throw error;
  }
  return keys;
};

export const copyToHouseImages = async (sourceKeys: readonly string[]): Promise<string[]> => {
  const keys = newKeys("houses", sourceKeys.length);
  try {
    await forEachConcurrent(sourceKeys.length, 4, COPY_DEADLINE_MS, async (index, signal) => {
      await s3.send(
        new CopyObjectCommand({
          Bucket: bucket,
          Key: keys[index],
          CopySource: `${bucket}/${sourceKeys[index]}`,
        }),
        { abortSignal: signal }
      );
    });
  } catch (error) {
    await deleteObjects(keys);
    throw error;
  }
  return keys;
};

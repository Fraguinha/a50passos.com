import { GetObjectCommand, HeadObjectCommand, S3ServiceException } from "@aws-sdk/client-s3";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import express, { Request, Response } from "express";
import { createVariant, ImageSize, imageSizes, variantKey } from "../lib/houseImages.js";
import s3Config from "../lib/setup/s3.js";
import { parseNonNegativeInteger } from "../lib/validation.js";
import { findHouseImageKey } from "../models/house.js";

const router = express.Router();

const CACHE_CONTROL = "public, max-age=86400";
const VERSIONED_CACHE_CONTROL = "public, max-age=31536000, immutable";

const s3Status = (error: unknown): number | undefined =>
  error instanceof S3ServiceException ? error.$metadata.httpStatusCode : undefined;

const serveS3Object = async (key: string, cacheControl: string, req: Request, res: Response): Promise<boolean> => {
  const controller = new AbortController();
  let body: Readable | undefined;
  const onDisconnect = (): void => {
    if (!res.writableFinished) {
      controller.abort();
      body?.destroy();
      if (!res.destroyed) res.destroy();
    }
  };
  res.on("close", onDisconnect);
  req.on("aborted", onDisconnect);

  try {
    const range = req.headers.range?.trim();
    const requestedRange = range && /^bytes=(?:\d+-\d*|-\d+)$/.test(range) ? range : undefined;
    const ifNoneMatch = req.headers["if-none-match"];
    const response = await s3Config.s3.send(
      new GetObjectCommand({
        Bucket: s3Config.bucket,
        Key: key,
        ...(requestedRange ? { Range: requestedRange } : {}),
        ...(ifNoneMatch ? { IfNoneMatch: ifNoneMatch } : {}),
      }),
      { abortSignal: controller.signal }
    );
    if (!response.Body) {
      res.status(404).json({ error: "Not found" });
      return true;
    }
    if (!(response.Body instanceof Readable)) {
      throw new Error("S3 returned a non-streaming response body");
    }
    body = response.Body;
    if (controller.signal.aborted) {
      body.destroy();
      return true;
    }

    res.status(response.ContentRange || response.$metadata.httpStatusCode === 206 ? 206 : 200);
    res.setHeader("Content-Type", "image/webp");
    if (response.ContentLength !== undefined) res.setHeader("Content-Length", response.ContentLength);
    if (response.ContentRange) res.setHeader("Content-Range", response.ContentRange);
    if (response.ETag) res.setHeader("ETag", response.ETag);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", cacheControl);
    await pipeline(body, res, { signal: controller.signal });
  } catch (error) {
    if (res.destroyed) return true;
    if (res.headersSent) {
      res.destroy(error instanceof Error ? error : undefined);
      return true;
    }
    const status = s3Status(error);
    if (status === 304) {
      const etag = (error as S3ServiceException).$response?.headers?.etag;
      if (etag) res.setHeader("ETag", etag);
      res.setHeader("Cache-Control", cacheControl);
      res.status(304).end();
      return true;
    }
    if (status === 416) {
      try {
        const metadata = await s3Config.s3.send(
          new HeadObjectCommand({ Bucket: s3Config.bucket, Key: key }),
          { abortSignal: controller.signal }
        );
        if (metadata.ContentLength !== undefined) {
          res.setHeader("Content-Range", `bytes */${metadata.ContentLength}`);
        }
      } catch (headError) {
        console.error("Failed to read object metadata:", headError);
      }
      if (res.destroyed) return true;
      res.setHeader("Accept-Ranges", "bytes");
      res.status(416).end();
      return true;
    }
    if (status === 404) return false;
    res.status(502).json({ error: "Failed to load image" });
  } finally {
    res.off("close", onDisconnect);
    req.off("aborted", onDisconnect);
  }
  return true;
};

router.get("/images/house/:id/:index", async (req, res) => {
  const { size, v } = req.query;
  if (size !== undefined && (typeof size !== "string" || !Object.hasOwn(imageSizes, size))) {
    res.status(400).json({ error: "Invalid size" });
    return;
  }

  const index = parseNonNegativeInteger(req.params.index);
  const key = index === null || index < 1 ? null : await findHouseImageKey(req.params.id, index);
  if (!key) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const cacheControl = v === undefined ? CACHE_CONTROL : VERSIONED_CACHE_CONTROL;
  if (size === undefined) {
    if (!(await serveS3Object(key, cacheControl, req, res))) res.status(404).json({ error: "Not found" });
    return;
  }

  const imageSize = size as ImageSize;
  const target = variantKey(key, imageSize);
  if (await serveS3Object(target, cacheControl, req, res)) return;

  try {
    await createVariant(key, imageSize);
  } catch (error) {
    if (res.destroyed) return;
    if (s3Status(error) === 404) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    console.error(`Failed to create ${target}:`, error);
    res.status(502).json({ error: "Failed to load image" });
    return;
  }
  if (res.destroyed) return;
  if (!(await serveS3Object(target, cacheControl, req, res))) res.status(404).json({ error: "Not found" });
});

export default router;

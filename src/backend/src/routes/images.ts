import { GetObjectCommand, HeadObjectCommand, S3ServiceException } from "@aws-sdk/client-s3";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import express, { Request, Response } from "express";
import s3Config from "../lib/setup/s3.js";
import { parseNonNegativeInteger } from "../lib/validation.js";
import authenticator from "../middlewares/authentication.js";
import { findHouseImageKey } from "../models/house.js";
import { findTemporaryPhotoKey } from "../models/temporaryPhoto.js";

const router = express.Router();

const CACHE_CONTROL = "public, max-age=86400";

const parseIndex = (value: string): number | null => {
  const index = parseNonNegativeInteger(value);
  return index !== null && index >= 1 ? index : null;
};

const serveS3Object = async (key: string, req: Request, res: Response): Promise<void> => {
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
      return;
    }
    if (!(response.Body instanceof Readable)) {
      throw new Error("S3 returned a non-streaming response body");
    }
    body = response.Body;
    if (controller.signal.aborted) {
      body.destroy();
      return;
    }

    res.status(response.ContentRange || response.$metadata.httpStatusCode === 206 ? 206 : 200);
    res.setHeader("Content-Type", "image/webp");
    if (response.ContentLength !== undefined) res.setHeader("Content-Length", response.ContentLength);
    if (response.ContentRange) res.setHeader("Content-Range", response.ContentRange);
    if (response.ETag) res.setHeader("ETag", response.ETag);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", CACHE_CONTROL);
    await pipeline(body, res, { signal: controller.signal });
  } catch (error) {
    if (res.destroyed) return;
    if (res.headersSent) {
      res.destroy(error instanceof Error ? error : undefined);
      return;
    }
    const status = error instanceof S3ServiceException ? error.$metadata.httpStatusCode : undefined;
    if (status === 304) {
      const etag = (error as S3ServiceException).$response?.headers?.etag;
      if (etag) res.setHeader("ETag", etag);
      res.setHeader("Cache-Control", CACHE_CONTROL);
      res.status(304).end();
      return;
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
      if (res.destroyed) return;
      res.setHeader("Accept-Ranges", "bytes");
      res.status(416).end();
      return;
    }
    res.status(status === 404 ? 404 : 502).json({
      error: status === 404 ? "Not found" : "Failed to load image",
    });
  } finally {
    res.off("close", onDisconnect);
    req.off("aborted", onDisconnect);
  }
};

router.get("/images/house/:id/:index", async (req, res) => {
  const index = parseIndex(req.params.index);
  const key = index === null ? null : await findHouseImageKey(req.params.id, index);
  if (!key) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await serveS3Object(key, req, res);
});

router.get<{ index: string }>("/images/temporary/:index", authenticator, async (req, res) => {
  const index = parseIndex(req.params.index);
  const key = index === null ? null : await findTemporaryPhotoKey(index);
  if (!key) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await serveS3Object(key, req, res);
});

export default router;

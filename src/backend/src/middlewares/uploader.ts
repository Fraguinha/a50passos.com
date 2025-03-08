import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { rm } from "node:fs/promises";
import os from "node:os";

export class UnsupportedFileError extends Error {}

const storage = multer.diskStorage({ destination: os.tmpdir() });

const filter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (file.mimetype.startsWith("image/") || file.mimetype === "application/octet-stream") {
    cb(null, true);
  } else {
    cb(new UnsupportedFileError("Only image files are allowed"));
  }
};

const uploader = multer({
  storage,
  fileFilter: filter,
  limits: {
    files: 50,
    fileSize: 1000 * 1000 * 10,
    parts: 100,
  },
});

export const removeUploads = async (files: readonly Express.Multer.File[]): Promise<void> => {
  await Promise.all(
    files.map((file) =>
      rm(file.path, { force: true }).catch((error) => console.error(`Failed to remove ${file.path}:`, error))
    )
  );
};

export default uploader;

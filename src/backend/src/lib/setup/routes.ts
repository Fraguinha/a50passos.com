import { Express, NextFunction, Request, Response } from "express";
import multer from "multer";
import { UnsupportedFileError } from "../../middlewares/uploader.js";
import auth from "../../routes/auth.js";
import houses from "../../routes/houses.js";
import images from "../../routes/images.js";
import meta from "../../routes/meta.js";
import photos from "../../routes/photos.js";
import sitemap from "../../routes/sitemap.js";

const clientErrorStatus = (error: unknown): number | undefined => {
  if (error instanceof multer.MulterError || error instanceof UnsupportedFileError) return 400;
  if (typeof error === "object" && error !== null && "status" in error && typeof error.status === "number") {
    return error.status >= 400 && error.status < 500 ? error.status : undefined;
  }
  return undefined;
};

const configure = (app: Express) => {
  app.get("/healthz", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api", auth);
  app.use("/api", meta);
  app.use("/api", houses);
  app.use("/api", photos);
  app.use("/api", images);
  app.use("/api", sitemap);

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    const status = clientErrorStatus(error);
    if (status !== undefined) {
      res.status(status).json({ error: error instanceof Error ? error.message : "Bad request" });
      return;
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  });
};

export default { configure };

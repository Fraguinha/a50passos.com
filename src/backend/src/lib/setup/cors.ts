import cors from "cors";
import { Express } from "express";

const configure = (app: Express) => {
  app.use(
    cors({
      origin: process.env.NODE_ENV === "production"
        ? [
          "https://a50passos.com",
          "https://www.a50passos.com",
          "https://a50passos.pt",
          "https://www.a50passos.pt",
        ]
        : "http://backend:8080",
      credentials: true,
    })
  );
};

export default { configure };

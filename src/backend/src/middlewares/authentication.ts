import type { NextFunction, Request, Response } from "express";

const authenticator = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    res.status(401).json({ authenticated: false });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  next();
};

export default authenticator;

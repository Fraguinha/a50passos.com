import express from "express";
import passport from "passport";
import rateLimiter from "../middlewares/rateLimiter.js";
import { User } from "../models/user.js";

const router = express.Router();

const toSafeUser = (user: User) => ({
  id: user.id,
  email: user.email,
});

router.post("/auth/status", (req, res) => {
  if (req.isAuthenticated() && req.user) {
    res.json({ authenticated: true, user: toSafeUser(req.user as User) });
  } else {
    res.json({ authenticated: false });
  }
});

router.post("/auth/login", rateLimiter, (req, res, next) => {
  passport.authenticate("local", (err: unknown, user: User | false) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ success: false, error: "Invalid credentials" });
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.json({ success: true, user: toSafeUser(user) });
    });
  })(req, res, next);
});

router.post("/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.json({ success: true });
  });
});

export default router;

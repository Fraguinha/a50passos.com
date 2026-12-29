import express from "express";
import {
  buildAuthorizationUrl,
  buildLogoutUrl,
  clearSessionCookie,
  clearTxCookie,
  createOidcState,
  exchangeCodeForUser,
  getAuthConfig,
  logoutReturnUrl,
  originForRequest,
  readTxCookie,
  setSessionCookie,
  setTxCookie,
  statesMatch,
} from "../lib/setup/authentication.js";

const router = express.Router();

router.post("/auth/status", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.user) {
    res.json({ authenticated: true, user: req.user });
    return;
  }
  res.json({ authenticated: false });
});

router.get("/auth/login", (req, res) => {
  const cfg = getAuthConfig();
  if (!cfg.clientSecret) {
    res.status(503).send("SSO is not configured");
    return;
  }
  const tx = createOidcState(req, cfg);
  setTxCookie(res, tx, cfg);
  res.setHeader("Cache-Control", "no-store");
  res.redirect(302, buildAuthorizationUrl(tx, cfg));
});

router.get("/auth/callback", async (req, res) => {
  const cfg = getAuthConfig();
  const tx = readTxCookie(req, cfg);
  clearTxCookie(res, cfg);
  res.setHeader("Cache-Control", "no-store");

  if (typeof req.query.error === "string") {
    res.redirect(302, `/login?error=${req.query.error === "access_denied" ? "forbidden" : "sso_failed"}`);
    return;
  }

  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  if (!tx || !code || !state || !statesMatch(state, tx.state)) {
    res.redirect(302, "/login?error=sso_failed");
    return;
  }

  try {
    const user = await exchangeCodeForUser(code, tx, cfg);
    if (!user) {
      clearSessionCookie(res, cfg);
      res.redirect(302, "/login?error=forbidden");
      return;
    }
    setSessionCookie(res, user, cfg);
    res.redirect(302, cfg.postLoginPath);
  } catch (err) {
    console.error("OIDC callback failed:", err);
    res.redirect(302, "/login?error=sso_failed");
  }
});

router.post("/auth/logout", (req, res) => {
  const cfg = getAuthConfig();
  clearSessionCookie(res, cfg);
  clearTxCookie(res, cfg);
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, logoutUrl: buildLogoutUrl(logoutReturnUrl(req, cfg), cfg) });
});

router.get("/auth/sso-logout", (req, res) => {
  const cfg = getAuthConfig();
  clearSessionCookie(res, cfg);
  clearTxCookie(res, cfg);
  res.setHeader("Cache-Control", "no-store");
  res.redirect(302, buildLogoutUrl(`${originForRequest(req, cfg)}/login`, cfg));
});

export default router;

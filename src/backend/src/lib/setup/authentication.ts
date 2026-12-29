import crypto from "node:crypto";
import type { Express, Request, Response } from "express";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "admin";
}

export interface OidcConfig {
  appName: string;
  issuer: string;
  internalUrl: string;
  clientId: string;
  clientSecret: string;
  requiredGroup: string;
  allowedOrigins: string[];
  postLoginPath: string;
  secret: string;
  secure: boolean;
}

interface SessionPayload extends AuthUser {
  iat: number;
  exp: number;
}

interface OidcTxPayload {
  state: string;
  nonce: string;
  verifier: string;
  redirectUri: string;
  iat: number;
  exp: number;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const SESSION_TTL_SEC = 24 * 60 * 60;
const TX_TTL_SEC = 10 * 60;
const JWKS_TTL_MS = 10 * 60 * 1000;

let activeConfig: OidcConfig | null = null;
let cachedJwks: { keys: Array<Record<string, unknown>>; fetchedAt: number } | null = null;

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

function base64UrlEncode(value: Buffer | string): string {
  return Buffer.from(value).toString("base64url");
}

function sign(payload: string, secret: string): string {
  return crypto.createHmac("sha256", sha256(secret)).update(payload).digest("base64url");
}

function signObject(obj: object, secret: string): string {
  const payload = base64UrlEncode(JSON.stringify(obj));
  return `${payload}.${sign(payload, secret)}`;
}

function verifySignedObject<T>(token: string | undefined, secret: string): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = sign(payload, secret);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    if (typeof data.exp !== "number" || !Number.isFinite(data.exp) || data.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return data as T;
  } catch {
    return null;
  }
}

export function parseCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return part.slice(idx + 1).trim();
    }
  }
  return undefined;
}

function cookieHeader(name: string, value: string, maxAgeSec: number, secure: boolean): string {
  const parts = [`${name}=${value}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAgeSec}`];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getAuthConfig(): OidcConfig {
  if (!activeConfig) {
    throw new Error("Authentication not configured");
  }
  return activeConfig;
}

export function sessionCookieName(cfg = getAuthConfig()): string {
  return cfg.secure ? `__Host-${cfg.appName}_session` : `${cfg.appName}_session`;
}

export function txCookieName(cfg = getAuthConfig()): string {
  return cfg.secure ? `__Host-${cfg.appName}_oidc` : `${cfg.appName}_oidc`;
}

export function setSessionCookie(res: Response, user: AuthUser, cfg = getAuthConfig()): void {
  const now = Math.floor(Date.now() / 1000);
  const token = signObject({ ...user, iat: now, exp: now + SESSION_TTL_SEC } satisfies SessionPayload, cfg.secret);
  res.append("Set-Cookie", cookieHeader(sessionCookieName(cfg), token, SESSION_TTL_SEC, cfg.secure));
}

export function clearSessionCookie(res: Response, cfg = getAuthConfig()): void {
  res.append("Set-Cookie", cookieHeader(sessionCookieName(cfg), "", 0, cfg.secure));
}

export function setTxCookie(res: Response, tx: Omit<OidcTxPayload, "iat" | "exp">, cfg = getAuthConfig()): void {
  const now = Math.floor(Date.now() / 1000);
  const token = signObject({ ...tx, iat: now, exp: now + TX_TTL_SEC } satisfies OidcTxPayload, cfg.secret);
  res.append("Set-Cookie", cookieHeader(txCookieName(cfg), token, TX_TTL_SEC, cfg.secure));
}

export function readTxCookie(req: Request, cfg = getAuthConfig()): OidcTxPayload | null {
  return verifySignedObject<OidcTxPayload>(parseCookie(req.headers.cookie, txCookieName(cfg)), cfg.secret);
}

export function clearTxCookie(res: Response, cfg = getAuthConfig()): void {
  res.append("Set-Cookie", cookieHeader(txCookieName(cfg), "", 0, cfg.secure));
}

export function originForRequest(req: Request, cfg = getAuthConfig()): string {
  const rawHost = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0].trim().toLowerCase();
  const proto = cfg.secure ? "https" : String(req.headers["x-forwarded-proto"] ?? "http").split(",")[0].trim().toLowerCase();
  const candidate = `${proto}://${rawHost}`;
  if (rawHost && cfg.allowedOrigins.includes(candidate)) {
    return candidate;
  }
  return cfg.allowedOrigins[0];
}

export function buildAuthorizationUrl(tx: { state: string; nonce: string; verifier: string; redirectUri: string }, cfg = getAuthConfig()): string {
  const challenge = crypto.createHash("sha256").update(tx.verifier).digest("base64url");
  const params = new URLSearchParams({
    response_type: "code",
    client_id: cfg.clientId,
    redirect_uri: tx.redirectUri,
    scope: "openid profile email groups",
    state: tx.state,
    nonce: tx.nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  return `${cfg.issuer}/api/oidc/authorization?${params.toString()}`;
}

function internalOidcHeaders(cfg: OidcConfig, extra: Record<string, string> = {}): Record<string, string> {
  const issuerUrl = new URL(cfg.issuer);
  return {
    "X-Forwarded-Host": issuerUrl.host,
    "X-Forwarded-Proto": issuerUrl.protocol.replace(":", ""),
    ...extra,
  };
}

async function fetchJwks(cfg: OidcConfig, force = false): Promise<Array<Record<string, unknown>>> {
  if (!force && cachedJwks && Date.now() - cachedJwks.fetchedAt < JWKS_TTL_MS) {
    return cachedJwks.keys;
  }
  const res = await fetch(`${cfg.internalUrl}/jwks.json`, {
    headers: internalOidcHeaders(cfg),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error(`JWKS fetch failed: ${res.status}`);
  }
  const body = (await res.json()) as { keys?: Array<Record<string, unknown>> };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  cachedJwks = { keys, fetchedAt: Date.now() };
  return keys;
}

async function findSigningKey(kid: string | undefined, cfg: OidcConfig): Promise<crypto.KeyObject> {
  for (const force of [false, true]) {
    const keys = await fetchJwks(cfg, force);
    const match = kid
      ? keys.find((k) => k.kid === kid && k.kty === "RSA")
      : keys.find((k) => k.kty === "RSA" && (k.use === undefined || k.use === "sig"));
    if (match) {
      return crypto.createPublicKey({ key: match as crypto.webcrypto.JsonWebKey, format: "jwk" });
    }
  }
  throw new Error("No matching OIDC signing key found");
}

function normalizeGroups(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string");
}

export async function verifyIdToken(
  idToken: string,
  expectedNonce: string,
  cfg = getAuthConfig(),
): Promise<Record<string, unknown>> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Invalid ID token format");
  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8")) as { alg?: string; kid?: string };
  if (header.alg !== "RS256") throw new Error("Unsupported ID token algorithm");

  const publicKey = await findSigningKey(header.kid, cfg);
  const valid = crypto.verify(
    "RSA-SHA256",
    Buffer.from(`${headerB64}.${payloadB64}`),
    publicKey,
    Buffer.from(sigB64, "base64url"),
  );
  if (!valid) throw new Error("Invalid ID token signature");

  const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as Record<string, unknown>;
  const issuer = typeof payload.iss === "string" ? payload.iss.replace(/\/+$/, "") : "";
  if (issuer !== cfg.issuer) throw new Error("Invalid ID token issuer");

  const aud = payload.aud;
  const audValid = aud === cfg.clientId || (Array.isArray(aud) && aud.includes(cfg.clientId));
  if (!audValid) throw new Error("Invalid ID token audience");

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= now) throw new Error("ID token expired");
  if (typeof payload.nbf === "number" && payload.nbf > now + 60) throw new Error("ID token not yet valid");
  if (typeof payload.nonce !== "string" || !safeEqual(payload.nonce, expectedNonce)) {
    throw new Error("Invalid ID token nonce");
  }
  if (typeof payload.sub !== "string" || !payload.sub) throw new Error("Missing subject claim");
  return payload;
}

export async function exchangeCodeForUser(
  code: string,
  tx: OidcTxPayload,
  cfg = getAuthConfig(),
): Promise<AuthUser | null> {
  const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64");
  const tokenRes = await fetch(`${cfg.internalUrl}/api/oidc/token`, {
    method: "POST",
    headers: internalOidcHeaders(cfg, {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    }),
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: tx.redirectUri,
      code_verifier: tx.verifier,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!tokenRes.ok) {
    throw new Error(`OIDC token exchange failed: ${tokenRes.status}`);
  }
  const tokenData = (await tokenRes.json()) as { id_token?: string; access_token?: string };
  if (typeof tokenData.id_token !== "string") {
    throw new Error("OIDC response missing id_token");
  }

  const claims = await verifyIdToken(tokenData.id_token, tx.nonce, cfg);
  let groups = normalizeGroups(claims.groups);
  let email = typeof claims.email === "string" ? claims.email : "";
  let name = typeof claims.name === "string" ? claims.name : typeof claims.preferred_username === "string" ? claims.preferred_username : email;

  if ((groups.length === 0 || !email) && typeof tokenData.access_token === "string") {
    const userinfoRes = await fetch(`${cfg.internalUrl}/api/oidc/userinfo`, {
      headers: internalOidcHeaders(cfg, { Authorization: `Bearer ${tokenData.access_token}` }),
      signal: AbortSignal.timeout(10000),
    });
    if (userinfoRes.ok) {
      const info = (await userinfoRes.json()) as Record<string, unknown>;
      if (groups.length === 0) groups = normalizeGroups(info.groups);
      if (!email && typeof info.email === "string") email = info.email;
      if (!name && typeof info.name === "string") name = info.name;
    }
  }

  if (!groups.includes("admins") && !groups.includes(cfg.requiredGroup)) {
    return null;
  }

  return {
    id: String(claims.sub),
    email: email || String(claims.preferred_username || claims.sub),
    name: name || email || String(claims.sub),
    role: "admin",
  };
}

export function createConfig(secret: string, defaults: { appName: string; requiredGroup: string; allowedOrigins: string[]; postLoginPath: string }): OidcConfig {
  const issuer = (process.env.OIDC_ISSUER || "https://auth.fraguinha.com").replace(/\/+$/, "");
  const internalUrl = (process.env.OIDC_INTERNAL_URL || issuer).replace(/\/+$/, "");
  const allowedOrigins = (process.env.OIDC_ALLOWED_ORIGINS || defaults.allowedOrigins.join(","))
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, "").toLowerCase())
    .filter(Boolean);
  return {
    appName: defaults.appName,
    issuer,
    internalUrl,
    clientId: process.env.OIDC_CLIENT_ID || defaults.appName,
    clientSecret: process.env.OIDC_CLIENT_SECRET || "",
    requiredGroup: process.env.OIDC_REQUIRED_GROUP || defaults.requiredGroup,
    allowedOrigins,
    postLoginPath: defaults.postLoginPath,
    secret,
    secure: process.env.NODE_ENV === "production",
  };
}

const configure = (app: Express, secret: string, overrides?: Partial<OidcConfig>) => {
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }
  cachedJwks = null;
  const base = createConfig(secret, {
    appName: "a50passos",
    requiredGroup: "a50passos",
    allowedOrigins: [
      "https://a50passos.com",
      "https://www.a50passos.com",
      "https://a50passos.pt",
      "https://www.a50passos.pt",
    ],
    postLoginPath: "/",
  });
  activeConfig = { ...base, ...overrides };

  app.use((req, _res, next) => {
    const cfg = getAuthConfig();
    const session = verifySignedObject<SessionPayload>(parseCookie(req.headers.cookie, sessionCookieName(cfg)), cfg.secret);
    if (session && typeof session.id === "string" && typeof session.email === "string" && session.role === "admin") {
      req.user = { id: session.id, email: session.email, name: session.name || session.email, role: "admin" };
    }
    next();
  });
};

export function createOidcState(req: Request, cfg = getAuthConfig()) {
  const origin = originForRequest(req, cfg);
  return {
    state: base64UrlEncode(crypto.randomBytes(32)),
    nonce: base64UrlEncode(crypto.randomBytes(32)),
    verifier: base64UrlEncode(crypto.randomBytes(32)),
    redirectUri: `${origin}/api/auth/callback`,
  };
}

export function statesMatch(a: string, b: string): boolean {
  return safeEqual(a, b);
}

export function sanitizeReturnPath(raw: unknown): string {
  if (raw === "/login") return "/login";
  return "/";
}

export function logoutReturnUrl(req: Request, cfg = getAuthConfig()): string {
  const origin = originForRequest(req, cfg);
  const body = req.body as { returnTo?: unknown } | undefined;
  if (typeof body?.returnTo === "string") {
    return `${origin}${sanitizeReturnPath(body.returnTo)}`;
  }
  const referer = req.headers.referer;
  if (typeof referer === "string") {
    try {
      const parsed = new URL(referer);
      if (parsed.origin === origin) {
        return `${origin}${sanitizeReturnPath(parsed.pathname)}`;
      }
    } catch {
    }
  }
  return `${origin}/`;
}

export function buildLogoutUrl(returnUrl: string, cfg = getAuthConfig()): string {
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    post_logout_redirect_uri: returnUrl,
  });
  return `${cfg.issuer}/api/oidc/end-session?${params.toString()}`;
}

export default { configure };

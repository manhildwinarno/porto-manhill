// Single-admin session for /studio. Credentials come only from env vars
// (ADMIN_USERNAME / ADMIN_PASSWORD, compared server-side); the session is
// an HMAC-signed cookie (Web Crypto, so it verifies in both Node actions
// and the edge proxy). Nothing secret ever lives in code.

export const SESSION_COOKIE_NAME = "studio_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const enc = new TextEncoder();

function sessionSecret(): string {
  return process.env.STUDIO_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
}

function b64urlEncode(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecodeToBuffer(s: string): ArrayBuffer {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(sessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createSessionToken(): Promise<string> {
  const payload = `admin.${Date.now() + SESSION_TTL_MS}`;
  const key = await hmacKey();
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return `${payload}.${b64urlEncode(sig)}`;
}

export async function verifySessionToken(token: string | null | undefined): Promise<boolean> {
  if (!token || !sessionSecret()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [role, expRaw, sig] = parts as [string, string, string];
  if (role !== "admin") return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  try {
    const key = await hmacKey();
    return await crypto.subtle.verify(
      "HMAC",
      key,
      b64urlDecodeToBuffer(sig),
      enc.encode(`admin.${expRaw}`),
    );
  } catch {
    return false;
  }
}

export const SESSION_MAX_AGE = Math.floor(SESSION_TTL_MS / 1000);

async function digestOf(s: string): Promise<Uint8Array> {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return new Uint8Array(buf);
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a[i]! ^ b[i]!);
  return diff === 0;
}

/** Generic result: never reveals which field failed (PRD hard rule). */
export async function checkCredentials(username: string, password: string): Promise<boolean> {
  const expectedUser = process.env.ADMIN_USERNAME ?? "";
  const expectedPass = process.env.ADMIN_PASSWORD ?? "";
  if (!expectedUser || !expectedPass || !username || !password) return false;
  const [u1, u2, p1, p2] = await Promise.all([
    digestOf(username),
    digestOf(expectedUser),
    digestOf(password),
    digestOf(expectedPass),
  ]);
  return timingSafeEqualBytes(u1, u2) && timingSafeEqualBytes(p1, p2);
}

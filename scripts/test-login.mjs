/**
 * Smoke test for the login path (same steps as authLoginAction, without Next cookies).
 *
 *   npm run test:login              # .env.local ou shell (souvent localhost)
 *   npm run test:login:remote       # API Cloudflare prod (ignore .env.local)
 *   npm run test:login -- --remote --username admin --password user1234
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SignJWT, jwtVerify } from "jose";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envLocal = path.join(root, ".env.local");

/** Defaults alignés sur l’env Vercel / worker déployé (sans lire `.env.local`). */
const REMOTE_ENV = {
  BASE_URL: "https://jba-core-api.arouncloud.workers.dev",
  AUTH_SECRET: "jmYKIdWF3aIpFL+fxjnycl0rv6FkB7duv4wMGCxJJXo=",
  API_ACCEPT_LANGUAGE: "fr-FR",
};

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function applyRemoteEnv() {
  for (const [key, value] of Object.entries(REMOTE_ENV)) {
    process.env[key] = value;
  }
}

function parseArgs(argv) {
  let username = "admin";
  let password = "user1234";
  let remote = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--remote") {
      remote = true;
    } else if (argv[i] === "--username" && argv[i + 1]) {
      username = argv[++i].trim();
    } else if (argv[i] === "--email" && argv[i + 1]) {
      username = argv[++i].trim();
    } else if (argv[i] === "--password" && argv[i + 1]) {
      password = argv[++i];
    }
  }
  return { username, password, remote };
}

function getBaseUrl() {
  const raw = process.env.BASE_URL?.trim();
  if (!raw) {
    throw new Error("Missing BASE_URL (set in .env.local or the shell).");
  }
  let base = raw.replace(/\/+$/, "").replace(/\/api\/v1$/i, "");
  return `${base}/`;
}

function requireAuthSecret() {
  const raw = process.env.AUTH_SECRET?.trim();
  if (!raw) {
    throw new Error("Missing AUTH_SECRET (set in .env.local or the shell).");
  }
  return raw;
}

async function postLogin(baseUrl, username, password) {
  const url = new URL("api/v1/auth/login", baseUrl).toString();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Accept-Language": process.env.API_ACCEPT_LANGUAGE?.trim() || "fr-FR",
    },
    body: JSON.stringify({ username, password }),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text };
  }
  return { status: res.status, body };
}

async function mintSessionJwt(meDetails, authSecret) {
  const roleAssignments = meDetails.roleAssignments ?? [];
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const payload = {
    email: meDetails.email,
    roles: meDetails.roles,
    roleAssignments,
    user: { ...meDetails, roleAssignments },
    expiresAt: expiresAt.toISOString(),
  };
  const key = new TextEncoder().encode(authSecret);
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
  await jwtVerify(token, key, { algorithms: ["HS256"] });
  return { tokenLength: token.length, expiresAt };
}

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

function ok(message) {
  console.log(`✓ ${message}`);
}

const { username, password, remote } = parseArgs(process.argv.slice(2));
if (remote) {
  applyRemoteEnv();
} else {
  loadEnvFile(envLocal);
}

let baseUrl;
let authSecret;
try {
  baseUrl = getBaseUrl();
  authSecret = requireAuthSecret();
} catch (e) {
  fail(e instanceof Error ? e.message : String(e));
}

console.log(`Login smoke test for ${username}${remote ? " (remote Cloudflare API)" : ""}`);
console.log(`  POST ${new URL("api/v1/auth/login", baseUrl).toString()}`);

const { status, body } = await postLogin(baseUrl, username, password);

if (status === 404) {
  fail(
    `POST api/v1/auth/login returned 404. Check BASE_URL (must be worker root, not …/api/v1). URL tried: ${new URL("api/v1/auth/login", baseUrl)}`,
  );
}

if (status === 401) {
  fail(`POST api/v1/auth/login returned 401 — username or password rejected for ${username}.`);
}

if (status !== 200 || body.success !== true || !body.details) {
  console.error("Response:", JSON.stringify(body, null, 2));
  fail(`POST api/v1/auth/login failed with HTTP ${status}.`);
}

const me = body.details;
ok(`API login — ${me.fullName ?? me.email} (${(me.roles ?? []).join(", ")})`);

try {
  const { tokenLength, expiresAt } = await mintSessionJwt(me, authSecret);
  ok(`Session JWT — signed and verified (${tokenLength} chars, exp ~${expiresAt.toISOString()})`);
} catch (e) {
  console.error(e);
  fail("Session JWT step failed (AUTH_SECRET / payload).");
}

console.log("\nAll login steps OK. If Vercel still fails, confirm AUTH_SECRET on Production and redeploy.");

import "server-only";
import { cookies } from "next/headers";
import { createHmac } from "crypto";

const COOKIE = "hub_editor";

function secret(): string {
  return process.env.HUB_PASSCODE || "";
}

export function tokenFor(passcode: string): string {
  return createHmac("sha256", "ressler-training-hub").update(passcode).digest("hex");
}

/**
 * Laura, Dec 11 2026: "drop passcode", and she picked the whole dash. Nobody signs in any more:
 * every visitor sees the editor view and can add, change or delete. To put the passcode back,
 * make isEditor() return hasPasscode() again and requireEditor() throw when it is false.
 * The machine feeds (x-hub-key on /api/agent, /api/carwars, /api/phones, /api/bulletin, /api/activity)
 * are untouched and still need HUB_PASSCODE, so leave that env var in place.
 */
export async function isEditor(): Promise<boolean> {
  await cookies(); // every page that asks still renders per request, as it did when this read the sign-in cookie
  return true;
}

export async function requireEditor(): Promise<void> {}

/**
 * True when this device signed in with the trainer passcode at some point (the cookie lasts 180 days).
 * Only two things still look at it: the AI assistant, because each question bills the Anthropic account,
 * and the Usage page, to tell Laura's own visits from the team's.
 */
export async function hasPasscode(): Promise<boolean> {
  const pass = secret();
  if (!pass) return false;
  const store = await cookies();
  const v = store.get(COOKIE)?.value;
  return Boolean(v && v === tokenFor(pass));
}

export async function setEditorCookie(passcode: string): Promise<boolean> {
  const pass = secret();
  if (!pass || passcode !== pass) return false;
  const store = await cookies();
  store.set(COOKIE, tokenFor(pass), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return true;
}

export async function clearEditorCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

// ---------- store managers ----------
// GMs and managers can post notes, questions, and ideas. If MANAGER_CODE is set,
// they enter it once and a cookie remembers them. If it's not set, posting is open.
const MGR_COOKIE = "hub_manager";

export function managerCodeRequired(): boolean {
  return Boolean(process.env.MANAGER_CODE);
}

export async function canPost(): Promise<boolean> {
  if (await isEditor()) return true;
  const code = process.env.MANAGER_CODE;
  if (!code) return true;
  const store = await cookies();
  return store.get(MGR_COOKIE)?.value === tokenFor("mgr:" + code);
}

/** Checks a submitted code and remembers the device if it matches. */
export async function acceptManagerCode(submitted: string | null): Promise<boolean> {
  if (await canPost()) return true;
  const code = process.env.MANAGER_CODE;
  if (!code || !submitted || submitted.trim() !== code) return false;
  const store = await cookies();
  store.set(MGR_COOKIE, tokenFor("mgr:" + code), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365,
  });
  return true;
}

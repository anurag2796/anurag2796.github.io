// Username + password accounts for the personal dashboard.
// These accounts live only in this browser's localStorage. Nothing is sent to a server,
// so an account made in one browser does not exist in another browser, device or private window.

export interface LocalAccountRecord {
  username: string;
  salt: string;
  pwHash: string;
  title: string;
  createdAt: string;
}

export const ACCOUNTS_KEY = "kalki_portal_accounts_v1";
export const SESSION_KEY = "kalki_portal_session_v1";

const USERNAME_RE = /^[a-z0-9._-]+$/;

// Older builds silently stripped anything outside a-z 0-9 _ -, so "Pw Test.x" was saved as "pwtestx".
export function legacyCleanUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
}

export type UsernameCheck = { ok: true; value: string } | { ok: false; error: string };

// Usernames are not case sensitive. Spaces at the start or end are ignored.
// Anything else that is not allowed is reported instead of being removed.
export function checkUsername(raw: string): UsernameCheck {
  const value = raw.trim().toLowerCase();
  if (value.length < 2) {
    return { ok: false, error: "Username must be at least 2 characters." };
  }
  if (!USERNAME_RE.test(value)) {
    return {
      ok: false,
      error: "Usernames can only use letters, numbers, dots (.), dashes (-) and underscores (_). No spaces.",
    };
  }
  return { ok: true, value };
}

export function loadAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function hasLocalAccounts(): boolean {
  return loadAccounts().length > 0;
}

// Find the account for what the person typed. Falls back to the old stripped form so
// accounts made before usernames were checked can still sign in.
export function findAccount(raw: string, accounts: LocalAccountRecord[]): LocalAccountRecord | undefined {
  const typed = raw.trim().toLowerCase();
  return (
    accounts.find((a) => a.username === typed) ??
    accounts.find((a) => a.username === legacyCleanUsername(raw))
  );
}

function fnv1aHex(bytes: Uint8Array): string {
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i += 1) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export async function hashPassword(salt: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // crypto.subtle is missing on plain http pages other than localhost.
  return fnv1aHex(bytes);
}

export async function passwordMatches(account: LocalAccountRecord, password: string): Promise<boolean> {
  if ((await hashPassword(account.salt, password)) === account.pwHash) return true;
  // An account saved on a page without crypto.subtle used the short fallback hash.
  if (account.pwHash.length <= 8) {
    return fnv1aHex(new TextEncoder().encode(`${account.salt}:${password}`)) === account.pwHash;
  }
  return false;
}

export function newSalt(): string {
  const buf = new Uint8Array(12);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(buf);
    return Array.from(buf)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return Math.random().toString(36).slice(2, 14);
}

export function saveAccounts(accounts: LocalAccountRecord[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export const BROWSER_ONLY_NOTE =
  "Accounts are saved only in the browser where you made them. A different device, browser or private window will not have your account.";

export function noAccountMessage(typed: string): string {
  return `No account named "${typed}" on this browser. ${BROWSER_ONLY_NOTE} Create a new one here, or open the browser you used before.`;
}

export const STORAGE_BLOCKED_MESSAGE =
  "This browser would not let the page save your account (storage is blocked or full, which often happens in private windows). Allow site data for this page, or try a normal window.";

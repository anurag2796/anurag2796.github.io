import type { MerlinMember } from "./types";

export function formatDate(isoOrDate: string | null | undefined): string {
  if (!isoOrDate) return "—";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatTimeHHMM(date: Date | null): string {
  if (!date) return "—";
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function memberLabel(
  member: Pick<MerlinMember, "display_name" | "email"> | undefined,
  fallback = "Member",
): string {
  if (!member) return fallback;
  if (member.display_name && member.display_name.trim()) {
    return member.display_name.trim();
  }
  const prefix = member.email.split("@")[0];
  return prefix || member.email || fallback;
}

export function trimOrNull(val: string): string | null {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function parseOptionalInt(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export function isValidHttpsUrl(val: string): boolean {
  return val.trim().startsWith("https://");
}

export function isValidEmail(val: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val.trim());
}

import type {
  LinkKind,
  MerlinMember,
  OutreachChannel,
  OutreachOutcome,
  PersonGender,
  TaskStatus,
  TranscriptKind,
} from "./types";

export const LINK_KIND_LABELS: Record<LinkKind, string> = {
  github: "GitHub",
  drive: "Drive",
  chat: "Chat",
  design: "Design",
  calendar: "Calendar",
  meeting: "Meeting",
  email: "Email",
  other: "Link",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  doing: "Doing",
  todo: "To do",
  blocked: "Blocked",
  done: "Done",
};

export const OUTREACH_CHANNEL_LABELS: Record<OutreachChannel, string> = {
  linkedin: "LinkedIn",
  email: "Email",
  whatsapp: "WhatsApp",
  phone: "Phone",
  in_person: "In person",
  instagram: "Instagram",
  x: "X",
  facebook: "Facebook",
  reddit: "Reddit",
  discord: "Discord",
  event: "Event",
  other: "Other",
};

export const OUTREACH_OUTCOME_LABELS: Record<OutreachOutcome, string> = {
  sent: "Sent",
  replied: "Replied",
  meeting: "Meeting",
  interested: "Interested",
  declined: "Declined",
  sponsored: "Sponsored",
  other: "Other",
};

export const PERSON_GENDER_LABELS: Record<PersonGender, string> = {
  female: "Female",
  male: "Male",
  nonbinary: "Nonbinary",
  other: "Other",
  unspecified: "Unspecified",
};

export const TRANSCRIPT_KIND_LABELS: Record<TranscriptKind, string> = {
  people_record: "People record",
  discussion: "Discussion",
  outreach: "Outreach",
  other: "Other",
};

export function formatDate(isoOrDate: string | null | undefined): string {
  if (!isoOrDate) return "—";
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoOrDate.trim());
  const d = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatStandingsPct(pct: number): string {
  if (!Number.isFinite(pct) || pct <= 0) return "0";
  const rounded = Number(pct.toFixed(1));
  if (pct < 51 && rounded >= 51) {
    return "50.9";
  }
  return String(rounded);
}

export function recordOwnerId(row: {
  member_id?: string | null;
  user_id?: string | null;
}): string {
  return row.member_id ?? row.user_id ?? "";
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

export function safeHttpsUrl(val: string | null | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed.startsWith("https://")) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && parsed.hostname.length > 0 ? trimmed : null;
  } catch {
    return null;
  }
}

export function isValidHttpsUrl(val: string): boolean {
  return safeHttpsUrl(val) !== null;
}

export function isValidEmail(val: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val.trim());
}

export function normalizeUrl(val: string): string {
  return val.trim().replace(/\/+$/, "");
}

export function githubHandle(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^@/, "");
  if (!cleaned || /[\s/\\?#]/.test(cleaned)) return null;
  return cleaned;
}

export function githubProfileUrl(raw: string | null | undefined): string | null {
  const handle = githubHandle(raw);
  return handle ? `https://github.com/${encodeURIComponent(handle)}` : null;
}

export function isTaskOverdue(
  dueOn: string | null | undefined,
  status: TaskStatus,
): boolean {
  if (!dueOn || status === "done") return false;
  return dueOn < todayIsoDate();
}

export function splitHttpsLinks(
  raw: string,
): Array<{ kind: "link" | "text"; value: string }> {
  const parts: Array<{ kind: "link" | "text"; value: string }> = [];
  const regex = /(https:\/\/[^\s,<>]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ kind: "text", value: raw.slice(lastIndex, match.index) });
    }
    let url = match[1];
    let trailing = "";
    while (/[.,;)]$/.test(url)) {
      trailing = url.slice(-1) + trailing;
      url = url.slice(0, -1);
    }
    if (isValidHttpsUrl(url)) {
      parts.push({ kind: "link", value: url });
    } else {
      parts.push({ kind: "text", value: url });
    }
    if (trailing) {
      parts.push({ kind: "text", value: trailing });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < raw.length) {
    parts.push({ kind: "text", value: raw.slice(lastIndex) });
  }
  return parts;
}

export async function copyText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below when Clipboard API is unavailable.
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export interface ResolvedMemberAccess {
  isFounder: boolean;
  isArchmage: boolean;
  titleLabel: string;
}

export function parseJsonStringArray(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((v) => String(v).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function parseJsonStringMap(raw: string | undefined): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string" && v.trim()) out[k] = v.trim();
    }
    return out;
  } catch {
    return {};
  }
}

export function resolveMemberAccess(
  member: Pick<MerlinMember, "user_id" | "role">,
  settings: Record<string, string> | undefined,
): ResolvedMemberAccess {
  if (member.role === "owner") {
    return { isFounder: true, isArchmage: true, titleLabel: "First Friend" };
  }
  const archIds = new Set(parseJsonStringArray(settings?.archmage_ids));
  const titles = parseJsonStringMap(settings?.member_titles);
  const custom = titles[member.user_id];
  if (archIds.has(member.user_id)) {
    return {
      isFounder: false,
      isArchmage: true,
      titleLabel: custom || "Archmage",
    };
  }
  return {
    isFounder: false,
    isArchmage: false,
    titleLabel: custom || "Contributor (Title Pending)",
  };
}

/** Replace legacy capitalized platform name in prose without altering URLs. */
export function brandKalki(text: string): string {
  return text.replace(
    /(https?:\/\/\S+)|\bMerlin('s)?\b/g,
    (full, url: string | undefined, possessive: string | undefined) => {
      if (url) return url;
      return possessive ? "Kalki's" : "Kalki";
    },
  );
}

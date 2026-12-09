import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SignInView } from "./SignInView";
import { WaitlistView } from "./WaitlistView";
import { LiveWorkstreamsPanel } from "./LiveWorkstreamsPanel";
import { ROSTER_STANDING_DEFAULTS } from "./rosterDefaults";
import { copyText } from "../utils";

interface KalkiPublicHubProps {
  initialMode: "hub" | "signin" | "waitlist";
  callbackError: string | null;
  onClearCallbackError: () => void;
  canUseTeamAuth: boolean;
}

interface LocalAccountRecord {
  username: string;
  salt: string;
  pwHash: string;
  title: string;
  createdAt: string;
}

interface LocalWorkspaceData {
  calendar: Array<{ id: string; date: string; time: string; title: string; location: string }>;
  reminders: Array<{ id: string; title: string; when: string; approved: boolean; done: boolean }>;
  trips: Array<{ id: string; title: string; month: string; options: string; approved: boolean }>;
  outreach: Array<{ id: string; target: string; channel: string; note: string }>;
}

const ACCOUNTS_KEY = "kalki_portal_accounts_v1";
const SESSION_KEY = "kalki_portal_session_v1";
const DATA_PREFIX = "kalki_portal_space_v1_";
const PASSKEYS_KEY = "kalki_portal_passkeys_v1";
const CONTRIB_PROOFS_KEY = "kalki_portal_contrib_proofs_v1";

interface ContributionProofItem {
  id: string;
  member: string;
  kind: "Live Stream" | "LinkedIn Post" | "Kalki Transcript" | "Build / Design Hours" | "Outreach";
  hours: number;
  summary: string;
  proofUrl: string;
  status: "Verified Base" | "Pending Review";
  createdAt: string;
}

const VERIFIED_BASE_PROOFS: ContributionProofItem[] = [
  {
    id: "base-anurag-arch",
    member: "Kalki founder",
    kind: "Build / Design Hours",
    hours: 24,
    summary: "Built local-first Kalki server, SQLite WAL store, multi-user auth, AES-256 vault intake, 10 role PDFs, and GitHub Pages SPA (#/kalki).",
    proofUrl: "https://anurag2796.github.io/#/kalki",
    status: "Verified Base",
    createdAt: "2026-12-08",
  },
];

function loadContribProofs(): ContributionProofItem[] {
  try {
    const raw = localStorage.getItem(CONTRIB_PROOFS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const raw = atob(padded);
  const buf = new ArrayBuffer(raw.length);
  const out = new Uint8Array(buf);
  for (let i = 0; i < raw.length; i += 1) {
    out[i] = raw.charCodeAt(i);
  }
  return out;
}

function loadPasskeys(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PASSKEYS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

const DESIGN_SWATCHES = [
  { token: "--bg", hex: "#f7f5ef", label: "Warm Parchment" },
  { token: "--surface", hex: "#ffffff", label: "Card Surface" },
  { token: "--accent", hex: "#1b4d38", label: "Forest Emerald" },
  { token: "--gold", hex: "#a66c00", label: "Approval Amber" },
  { token: "--ink", hex: "#141f19", label: "Deep Ink" },
];

const OUTREACH_SNIPPETS = [
  {
    id: "rit",
    title: "RIT CampusGroups & Opt-In Mail Draft",
    audience: "Clubs, CampusGroups & Advisor-approved course groups (use Bcc: for opt-in batches)",
    text: `Subject: Building Kalki at RIT — local-first personal AI ("AI like UPI")\n\nHi everyone,\n\nI'm the founder of Kalki (M.S. CS, RIT), building it with fellow RIT engineers and designers. We're creating an everyday personal AI companion where your schedule, reminders, and files stay on your machine first ($0 local Ollama routing) and every external action waits for your approval.\n\nTry the live shareable portal or join our 15-20 tester sprint:\nhttps://anurag2796.github.io/#/kalki`,
  },
  {
    id: "aryan",
    title: "Aryan Irani — 1,000-Sponsor & Creator Outreach",
    audience: "aryanirani123@gmail.com · Google Developer Expert",
    text: `Subject: Building Kalki ("AI like UPI") — local-first personal AI & 30-day live sprint\n\nHi Aryan,\n\nBuilding Kalki with a small crew right now — local-first, privacy-first personal AI ("AI like UPI": user-owned storage, $0 local models, and explicit human approval before any spend or send). Would love 15 minutes to share a live walkthrough and explore partnering during our 1,000-Sponsor Sprint.\n\nPortal: https://anurag2796.github.io/#/kalki`,
  },
  {
    id: "awadh",
    title: "Awadh Seth — Visual Direction & Key Elements Brief",
    audience: "awadseth@gmail.com · MFA Visual Communication Design (RIT)",
    text: `Kalki Visual Direction Key Elements:\n1. Calm 3-Step Visual Map (Speak -> Private Brain -> Human Approves)\n2. Glanceable Visual Figures (Daily Approval Ring, Sponsor Sprint & Effort Pool Charts)\n3. Isolated 3-Column Day Grid (Today & Calendar, Daily Reminders, Travel Trade-offs)\n4. Explicit Role Wall (First Friend grants Archmage seats; all other users stay isolated)\nPalette: #f7f5ef parchment, #ffffff card, #1b4d38 emerald CTA, #a66c00 amber approval.`,
  },
];

interface RoleGuideCard {
  slug: string;
  member: string;
  roleTitle: string;
  track: string;
  summary: string;
  needToKnow: string[];
  actions: string[];
}

const EXEC_BI_CARDS = [
  {
    label: "What Kalki Is",
    headline: "Personal AI you own (\"AI like UPI\")",
    detail: "Organizes daily schedule, reminders, travel trade-offs, and outreach locally first ($0 Ollama routing) and pauses for human approval before spending or sending.",
  },
  {
    label: "How We Execute",
    headline: "10-day Core -> 20-day Sprint -> Public",
    detail: "Shipping with 15-20 early testers and the 1,000-Sponsor Sprint. Ownership pool is 51% First Friend / 49% Earned Contributor Pool via logged shipped work.",
  },
  {
    label: "Delivery Timeline",
    headline: "Web Live Now · App Store 3-5w",
    detail: "GitHub Pages (#/kalki) is live today. Dedicated HTTPS domain takes 1-3 days; TestFlight & APK beta take 1-2 weeks; public app stores take 3-5 weeks.",
  },
  {
    label: "Active Team & Access",
    headline: "Isolated Personal + Gated Archmage",
    detail: "Anyone creates a Username + Password workspace immediately. Invited team members sync via Email OTP; only the founder (First Friend) grants Archmage seats.",
  },
];

const SHARED_ACTIVITY_LOG = [
  { when: "Live Today", area: "GitHub Pages (#/kalki)", note: "Rebranded UI strings to Kalki, added Username/Password + WebAuthn Biometric Passkey workspaces, Executive BI summary, charts, and printable <Name>-<Role> guides." },
  { when: "Live Today", area: "Team Roster & 0% Standings", note: "Shows all 11 members including Shruti Shivani (merged co-admin Archmage), Anna (Archmage), Ishan (Archmage Infra), and Tanvi even at 0.0%." },
  { when: "Root Cause Found", area: "Email OTP / Waitlist (HTTP 429)", note: "Waitlist saves SQL rows without sending mail; Supabase default built-in mailer hits HTTP 429 rate limits until custom SMTP is configured in Supabase." },
  { when: "Synced Today", area: "Private Encrypted Vault", note: "Synced 1,145 local readable files + 14M Messages backup (0600) into /Volumes/KalkiVault; external browser archives remain manual drop-folder imports." },
  { when: "Log Verified", area: "Study Audit (Dec 7-8)", note: "Confirmed 0 Amazon interview study hours logged across Dec 7-8 archives (correcting earlier voice estimate)." },
];

const ROLE_GUIDE_CARDS: RoleGuideCard[] = [
  {
    slug: "Aryan-Outreach-Archmage",
    member: "Aryan",
    roleTitle: "Archmage · Primary Outreach Lead",
    track: "Growth & 1,000-Sponsor Sprint",
    summary: "Lead external community outreach, RIT opt-in campus momentum, and creator/sponsor conversations.",
    needToKnow: [
      "Archmage means core track lead with team visibility granted strictly by the founder (First Friend).",
      "Earned equity/pool comes from measurable shipped contributions inside the 49% contributor pool.",
      "Your submitted waitlist CV is stored in the founder's Admin view (waitlist resume bucket); no action is blocked for your outreach sprint.",
    ],
    actions: [
      "Read the 4 Executive BI cards above so you can explain What / How / Timeline in 60 seconds.",
      "Open 'Design System & Outreach Drafts' to copy the Aryan Irani and RIT CampusGroups/opt-in templates.",
      "Log your first outreach targets inside your Personal Dashboard or Invited Team workspace.",
    ],
  },
  {
    slug: "Awadh-Design-Archmage",
    member: "Awadh Seth",
    roleTitle: "Archmage · Visual Design (MFA RIT)",
    track: "Brand & Dashboard Visual System",
    summary: "Own the calm visual hierarchy, Warm Parchment / Forest Emerald tokens, and Figma component review.",
    needToKnow: [
      "Five core visual elements: 3-step SVG workflow map, Recharts figures above tables, isolated 3-column day grid, explicit role badge wall, and warm/emerald/amber palette.",
      "Figma desktop bridge can mirror swatches and components directly once a Figma frame is open.",
    ],
    actions: [
      "Review the color swatches and 5 visual elements under 'Design System & Outreach Drafts'.",
      "Audit hierarchy: ensure newcomers see summary figures before diving into operational logs.",
      "Share Figma frame refinements for the mobile companion and public hub.",
    ],
  },
  {
    slug: "Prakhyat-AI-Engineering",
    member: "Prakhyat",
    roleTitle: "AI Engineering Contributor",
    track: "Model Routing & Workflows",
    summary: "Support local-first Ollama + frontier routing, reliability benchmarks, and approval-gated tool execution.",
    needToKnow: [
      "All user-facing experiences carry the Kalki name; underlying database tables stay stable so cloud auth does not break.",
      "You can sign in immediately with a personal Username/Password workspace or Invited Team Email OTP.",
    ],
    actions: [
      "Create your Username/Password workspace on #/kalki or verify your prakyat02@gmail.com Email OTP invite.",
      "Inspect the live charts and workflow cards to propose telemetry metrics worth surfacing.",
      "Track daily engineering milestones inside your workspace.",
    ],
  },
  {
    slug: "Kushagra-Onboarding",
    member: "Kushagra",
    roleTitle: "Contributor (Pending Final Title)",
    track: "Onboarding & Product Support",
    summary: "Get oriented quickly via the BI summary, pick your focus area with the founder, and test the daily flow.",
    needToKnow: [
      "Email g.kushagra30@gmail.com is registered in onboarding with no premature Archmage label until the founder assigns your exact title.",
      "You can test reminders, calendar .ics export, and outreach logging right now.",
    ],
    actions: [
      "Create your personal workspace below (or accept your Email OTP invite).",
      "Download your Kushagra-Onboarding guide from this tab and test the 3-column daily workflow.",
      "Confirm your preferred specialization with the founder so your title updates in Team Roster.",
    ],
  },
  {
    slug: "Anna-Archmage",
    member: "Anna",
    roleTitle: "Archmage · Product & Onboarding Lead",
    track: "Product Walkthrough & Team Alignment",
    summary: "Promoted to Archmage by the founder — own newcomer clarity, 2-Page Features Guide, and Week-1 product slice.",
    needToKnow: [
      "Promoted to Archmage per First Friend; Shareable portal #/kalki and 2-Page Features Guide are live.",
      "Your isolated personal workspace keeps private notes separate from shared Archmage controls.",
    ],
    actions: [
      "Confirm your Email & GitHub handle with the founder so your Supabase invite row is added.",
      "Share your top UX catches (like portfolio vs app links) and record 10 outside people.",
    ],
  },
  {
    slug: "Shlok-UX-Design",
    member: "Shlok",
    roleTitle: "UX Design Contributor",
    track: "Flows & Clarity",
    summary: "Streamline multi-screen flows into high-level executive cards before progressive disclosure.",
    needToKnow: [
      "First-time visitors asked for summary-first progressive disclosure rather than dense raw tables.",
    ],
    actions: [
      "Test the first-visit experience from header -> BI cards -> personal workspace.",
      "Suggest friction cuts for Email OTP onboarding and approval banners.",
    ],
  },
  {
    slug: "Shruti-Shivani-Archmage",
    member: "Shruti Shivani",
    roleTitle: "Archmage · Co-Admin & Security Architecture",
    track: "Co-Admin Parity, Security & Local Node Setup",
    summary: "Merged single Archmage profile (host admin parity granted) covering zero-egress audits and running your own laptop node.",
    needToKnow: [
      "Ubuntu (nv) 1-line install: curl -fsSL http://100.73.91.38:8787/download/install-kalki.sh | bash",
      "Windows (ss) 1-line install: irm http://100.73.91.38:8787/download/install-kalki.ps1 | iex",
    ],
    actions: [
      "Run the 1-line install script on your Windows (ss) or Ubuntu (nv) laptop via Tailscale.",
      "Confirm your email/GitHub handle with the founder and review domain registration custody options.",
    ],
  },
  {
    slug: "Shubh-Visual-3D-Design",
    member: "Shubh",
    roleTitle: "Visual & 3D Design Contributor",
    track: "Motion & Spatial Identity",
    summary: "Explore spatial visual assets and subtle calm motion cues matching the Warm Parchment system.",
    needToKnow: [
      "Palette centers on #f7f5ef parchment, #1b4d38 emerald, and #a66c00 amber approval highlights.",
    ],
    actions: [
      "Inspect the SVG workflow strip and emblem on #/kalki.",
      "Coordinate spatial/hero visual studies with Awadh.",
    ],
  },
  {
    slug: "Ishan-Archmage",
    member: "Ishan",
    roleTitle: "Archmage · Backend, Cloud & GPU AI Infra",
    track: "Cloud & GPU Infrastructure",
    summary: "Lead backend scalability, encrypted node sync, and distributed GPU / federated inference planning.",
    needToKnow: [
      "Local-first privacy model never sends raw user data to external clouds without explicit redaction.",
      "Orin (100.81.235.83) stays strictly separated by IP boundary and is currently offline on Tailscale.",
    ],
    actions: [
      "Create your Username + Password workspace on #/kalki and register a Biometric Passkey if on a supported device.",
      "Review local-first Python architecture (/app on Tailscale) and map federated GPU / Ollama worker topology.",
    ],
  },
  {
    slug: "Tanvi-Onboarding",
    member: "Tanvi",
    roleTitle: "Contributor · Product & Onboarding",
    track: "Team Onboarding & Flows",
    summary: "Help streamline newcomer onboarding clarity and pick your active focus track with the council.",
    needToKnow: [
      "Waitlist/Email OTP currently hits Supabase HTTP 429 rate limits until custom SMTP is enabled; Username + Password works right away.",
      "Only the founder (First Friend) approves Archmage badges or custom titles.",
    ],
    actions: [
      "Open your Personal Dashboard below right now and log your first test note or outreach draft.",
      "Introduce your skills so the team can vote or assign your track title.",
    ],
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildRoleGuideHtml(card: RoleGuideCard): string {
  const knows = card.needToKnow.map((k) => `<li>${escapeHtml(k)}</li>`).join("");
  const acts = card.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(card.slug)} — Kalki Role Guide</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f7f5ef; color: #141f19; margin: 36px auto; max-width: 720px; padding: 0 20px; line-height: 1.5; }
  .card { background: #fff; border: 1px solid #d9dfd6; border-radius: 14px; padding: 24px; }
  .kicker { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: #1b4d38; text-transform: uppercase; margin: 0 0 6px; }
  h1 { margin: 0 0 6px; font-size: 26px; }
  .sub { color: #526259; margin: 0 0 18px; }
  h2 { font-size: 16px; color: #1b4d38; margin: 18px 0 8px; }
  ul { margin: 0; padding-left: 20px; }
  li { margin-bottom: 6px; }
  .foot { margin-top: 22px; font-size: 12px; color: #526259; }
</style>
</head>
<body>
  <div class="card">
    <p class="kicker">KALKI · ${escapeHtml(card.slug)}</p>
    <h1>${escapeHtml(card.member)} — ${escapeHtml(card.roleTitle)}</h1>
    <p class="sub">${escapeHtml(card.track)} · ${escapeHtml(card.summary)}</p>
    <h2>What You Need to Know</h2>
    <ul>${knows}</ul>
    <h2>Your Action Plan</h2>
    <ul>${acts}</ul>
    <p class="foot">Portal: https://anurag2796.github.io/#/kalki · Use File → Print → Save as PDF anytime.</p>
  </div>
</body>
</html>`;
}

function downloadRoleGuideHtml(card: RoleGuideCard) {
  const html = buildRoleGuideHtml(card);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${card.slug}.html`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function printRoleGuide(card: RoleGuideCard) {
  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) {
    downloadRoleGuideHtml(card);
    return;
  }
  win.document.open();
  win.document.write(buildRoleGuideHtml(card));
  win.document.close();
  setTimeout(() => win.print(), 250);
}

const FEATURES_2PAGE = {
  plain: [
    "Personal assistant ('AI like UPI') organizing daily schedule, reminders, travel options, notes & outreach in one calm space.",
    "Runs local-first on your machine before touching external clouds — saving cost and protecting private life data.",
    "Always pauses for explicit human approval before sending messages externally or spending money.",
    "Instant browser preview via Username + Password on #/kalki; invited teammates sync via Email OTP.",
    "Executive BI cards (What, How, Timeline, Team) + charts come first so anyone understands in 30 seconds.",
    "Personalized <Name>-<Role> briefs and Fair 49% Earned Contributor Pool track what every builder ships.",
  ],
  technical: [
    "Hybrid model router: local Ollama (qwen3.5:9b at $0/token) handles capture & triage before frontier cloud escalation.",
    "Host Python HTTP daemon (merlin_dashboard.py) with WAL SQLite persistence (merlin_store.py) and REST /api/state telemetry.",
    "Multi-user auth (merlin_auth.py): salted scrypt password hashing, HTTP-only sessions, strict per-user SQLite data isolation.",
    "Founder-only RBAC gate (_require_founder HTTP 403 on host; Supabase RLS & owner/archmage claim on cloud).",
    "Privacy-preserving FTS5 memory search (merlin_memory.py) with automatic contact stripping on shared/research exports.",
    "AES-256 macOS encrypted vault helper (kalki_intake.py --create-encrypted-vault) using interactive getpass & native macOS TCC.",
    "Built today: multi-user dashboards, BI visuals, PDFs, vault staging. Roadmap next: domain HTTPS, mobile apps, Playwright automation & cloud PII redaction.",
  ],
};

function openFeaturesTwoPageSheet() {
  const p1 = FEATURES_2PAGE.plain.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
  const p2 = FEATURES_2PAGE.technical.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Kalki — 2-Page Features Guide</title><style>
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#f7f5ef;color:#141f19;margin:32px auto;max-width:740px;padding:0 18px;line-height:1.55;}
    .page{background:#fff;border:1px solid #d9dfd6;border-radius:14px;padding:24px;margin-bottom:22px;page-break-after:always;}
    .kicker{font-size:12px;font-weight:700;letter-spacing:.08em;color:#1b4d38;text-transform:uppercase;margin:0 0 6px;}
    h1{margin:0 0 8px;font-size:24px;} li{margin-bottom:8px;}
  </style></head><body>
    <section class="page"><p class="kicker">PAGE 1 OF 2 · PLAIN-ENGLISH OVERVIEW (LAYMAN'S TERMS)</p><h1>What Kalki Does for Everyone</h1><ul>${p1}</ul></section>
    <section class="page"><p class="kicker">PAGE 2 OF 2 · TECHNICAL ARCHITECTURE &amp; CAPABILITIES</p><h1>How Kalki Works Under the Hood</h1><ul>${p2}</ul></section>
  </body></html>`;
  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) {
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Kalki-2Page-Features-Guide.html";
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 250);
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i += 1) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function loadAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function defaultWorkspaceData(username: string): LocalWorkspaceData {
  return {
    calendar: [
      { id: "c1", date: new Date().toISOString().slice(0, 10), time: "10:00 AM", title: `[Sample] ${username}: Add your first personal event`, location: "Your browser only" },
    ],
    reminders: [],
    trips: [],
    outreach: [],
  };
}

function loadWorkspaceData(username: string): LocalWorkspaceData {
  try {
    const raw = localStorage.getItem(`${DATA_PREFIX}${username}`);
    if (!raw) return defaultWorkspaceData(username);
    return { ...defaultWorkspaceData(username), ...JSON.parse(raw) };
  } catch {
    return defaultWorkspaceData(username);
  }
}

function downloadIcs(username: string, events: LocalWorkspaceData["calendar"]) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kalki//Personal Workspace//EN"];
  for (const ev of events) {
    const d = (ev.date || "2026-12-10").replace(/-/g, "");
    lines.push("BEGIN:VEVENT", `UID:${ev.id}@kalki.local`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${ev.title}`, `LOCATION:${ev.location || ""}`, "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `kalki-${username}-calendar.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function KalkiPublicHub({
  initialMode,
  callbackError,
  onClearCallbackError,
  canUseTeamAuth,
}: KalkiPublicHubProps) {
  const [section, setSection] = useState<"personal" | "guides" | "signin" | "waitlist" | "briefs">(
    initialMode === "signin" ? "signin" : initialMode === "waitlist" ? "waitlist" : "personal",
  );
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [customNoteTitle, setCustomNoteTitle] = useState("Contributor (Pending Title)");
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeUser, setActiveUser] = useState<LocalAccountRecord | null>(() => {
    try {
      const u = localStorage.getItem(SESSION_KEY);
      if (!u) return null;
      return loadAccounts().find((a) => a.username === u) ?? null;
    } catch {
      return null;
    }
  });
  const [spaceData, setSpaceData] = useState<LocalWorkspaceData>(() =>
    activeUser ? loadWorkspaceData(activeUser.username) : defaultWorkspaceData("guest"),
  );
  const [hostUrl, setHostUrl] = useState("http://100.73.91.38:8787");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [passkeys, setPasskeys] = useState<Record<string, string>>(() => loadPasskeys());
  const [bioMessage, setBioMessage] = useState<string | null>(null);
  const [contribProofs, setContribProofs] = useState<ContributionProofItem[]>(() => loadContribProofs());
  const [proofMember, setProofMember] = useState("");
  const [proofKind, setProofKind] = useState<ContributionProofItem["kind"]>("Live Stream");
  const [proofHours, setProofHours] = useState("1");
  const [proofSummary, setProofSummary] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const hasWebAuthn =
    typeof window !== "undefined" &&
    Boolean(window.PublicKeyCredential && navigator.credentials);

  // Quick personal add inputs
  const [calTitle, setCalTitle] = useState("");
  const [calDate, setCalDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [remTitle, setRemTitle] = useState("");
  const [outTarget, setOutTarget] = useState("");
  const [outChannel, setOutChannel] = useState("Email");

  useEffect(() => {
    if (activeUser) {
      setSpaceData(loadWorkspaceData(activeUser.username));
    }
  }, [activeUser]);

  function saveSpace(next: LocalWorkspaceData) {
    setSpaceData(next);
    if (activeUser) {
      localStorage.setItem(`${DATA_PREFIX}${activeUser.username}`, JSON.stringify(next));
    }
  }

  async function handlePersonalAuth(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (cleanUser.length < 2) {
      setAuthError("Username must be at least 2 characters (letters, numbers, _ or -).");
      return;
    }
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    const accounts = loadAccounts();
    const existing = accounts.find((a) => a.username === cleanUser);
    if (authTab === "signup") {
      if (existing) {
        setAuthError("That username already exists on this browser. Pick Sign In instead.");
        return;
      }
      const salt = Math.random().toString(36).slice(2, 12);
      const pwHash = await sha256Hex(`${salt}:${password}`);
      const created: LocalAccountRecord = {
        username: cleanUser,
        salt,
        pwHash,
        title: customNoteTitle.trim() || "Personal Workspace",
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, created]));
      localStorage.setItem(SESSION_KEY, cleanUser);
      setActiveUser(created);
      setPassword("");
      return;
    }
    if (!existing) {
      setAuthError("No local account found for that username here. Use Create Account first.");
      return;
    }
    const checkHash = await sha256Hex(`${existing.salt}:${password}`);
    if (checkHash !== existing.pwHash) {
      setAuthError("Incorrect password for that username.");
      return;
    }
    localStorage.setItem(SESSION_KEY, existing.username);
    setActiveUser(existing);
    setPassword("");
  }

  async function handleBiometricSignIn() {
    setAuthError(null);
    setBioMessage(null);
    if (!hasWebAuthn) {
      setAuthError("Biometric Passkey (WebAuthn) is not supported in this browser. Sign in with Username + Password.");
      return;
    }
    const accounts = loadAccounts();
    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const allowList: PublicKeyCredentialDescriptor[] = [];
    if (cleanUser && passkeys[cleanUser]) {
      allowList.push({ type: "public-key", id: fromBase64Url(passkeys[cleanUser]) });
    } else if (!cleanUser) {
      for (const credId of Object.values(passkeys)) {
        allowList.push({ type: "public-key", id: fromBase64Url(credId) });
      }
    }
    if (allowList.length === 0) {
      setAuthError(
        cleanUser
          ? `No biometric passkey saved on this browser for @${cleanUser}. Sign in once with Password and click "Enable Biometric Passkey".`
          : "No biometric passkey saved on this browser yet. Create an account or sign in once with Password first.",
      );
      return;
    }
    try {
      const challengeBuf = new ArrayBuffer(32);
      const challenge = new Uint8Array(challengeBuf);
      window.crypto.getRandomValues(challenge);
      const cred = (await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: allowList,
          userVerification: "required",
          timeout: 60000,
        },
      })) as PublicKeyCredential | null;
      if (!cred) {
        setAuthError("Biometric unlock was cancelled.");
        return;
      }
      const matchedId = toBase64Url(new Uint8Array(cred.rawId));
      const matchedEntry = Object.entries(passkeys).find(
        ([, stored]) => stored === matchedId || stored === cred.id,
      );
      const targetUser = matchedEntry
        ? accounts.find((a) => a.username === matchedEntry[0])
        : undefined;
      if (!targetUser) {
        setAuthError("Passkey verified, but its local profile is missing on this browser.");
        return;
      }
      localStorage.setItem(SESSION_KEY, targetUser.username);
      setActiveUser(targetUser);
      setPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `Biometric unlock failed: ${err.message}`
          : "Biometric unlock could not be completed on this device.",
      );
    }
  }

  async function handleRegisterPasskey() {
    if (!activeUser || !hasWebAuthn) return;
    setBioMessage(null);
    try {
      const challengeBuf = new ArrayBuffer(32);
      const challenge = new Uint8Array(challengeBuf);
      window.crypto.getRandomValues(challenge);
      const userBytes = new TextEncoder().encode(activeUser.username);
      const userBuf = new ArrayBuffer(userBytes.length);
      new Uint8Array(userBuf).set(userBytes);
      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "Kalki Local Workspace" },
          user: {
            id: new Uint8Array(userBuf),
            name: activeUser.username,
            displayName: activeUser.username,
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
        },
      })) as PublicKeyCredential | null;
      if (!cred) {
        setBioMessage("Biometric setup cancelled.");
        return;
      }
      const nextMap = {
        ...passkeys,
        [activeUser.username]: toBase64Url(new Uint8Array(cred.rawId)),
      };
      localStorage.setItem(PASSKEYS_KEY, JSON.stringify(nextMap));
      setPasskeys(nextMap);
      setBioMessage("Face ID / Touch ID / Windows Hello passkey enabled for this browser.");
    } catch (err) {
      setBioMessage(
        err instanceof Error
          ? `Could not enable passkey: ${err.message}`
          : "Biometric passkey setup failed on this device.",
      );
    }
  }

  const chartSeries = useMemo(() => {
    const doneRem = spaceData.reminders.filter((r) => r.done).length;
    const appRem = spaceData.reminders.filter((r) => r.approved && !r.done).length;
    const waitRem = Math.max(0, spaceData.reminders.length - doneRem - appRem);
    const waitTrips = spaceData.trips.filter((t) => !t.approved).length;
    return [
      { metric: "Calendar", count: spaceData.calendar.length, fill: "#1b4d38" },
      { metric: "Approved", count: doneRem + appRem + spaceData.trips.filter((t) => t.approved).length, fill: "#2e7d5b" },
      { metric: "Needs Review", count: waitRem + waitTrips, fill: "#a66c00" },
      { metric: "Outreach", count: spaceData.outreach.length, fill: "#2457d6" },
    ];
  }, [spaceData]);

  const overviewChartData = useMemo(
    () => [
      { stage: "First Friend Floor", value: 51, fill: "#1b4d38" },
      { stage: "Earned Council Pool", value: 49, fill: "#2457d6" },
      { stage: "Track Readiness %", value: 90, fill: "#207a52" },
    ],
    [],
  );

  if (section === "signin") {
    return (
      <SignInView
        initialError={callbackError}
        onBackToWaitlist={() => {
          onClearCallbackError();
          setSection("personal");
        }}
        onSignedIn={() => {
          onClearCallbackError();
        }}
      />
    );
  }

  if (section === "waitlist") {
    return (
      <WaitlistView
        onGoToSignIn={() => setSection(canUseTeamAuth ? "signin" : "personal")}
      />
    );
  }

  return (
    <div className="merlin-shell" style={{ paddingBottom: 96 }}>
      <div className="merlin-dash-wrap">
        {/* Top Hero & Visual Identity Header */}
        <header className="merlin-card" style={{ background: "#fff", borderColor: "#d9dfd6" }}>
          <div className="merlin-row-between">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <svg width="36" height="36" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="9" fill="#1b4d38" />
                <path d="M10 8V24M10 16L22 8M13 14L22 24" stroke="#f7f5ef" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <p className="kicker" style={{ margin: 0 }}>KALKI · PRIVACY-FIRST PERSONAL AI ("AI LIKE UPI")</p>
                <h1 className="merlin-h1" style={{ marginTop: 2 }}>Personal Dashboard &amp; Live Build Hub</h1>
              </div>
            </div>
            <div className="merlin-actions">
              <a href="#/" className="btn btn-secondary btn-sm" title="Leaves Kalki and opens the portfolio site">Portfolio ↗</a>
            </div>
          </div>

          <p className="merlin-p">
            Calm everyday assistant for schedule, daily reminders, travel trade-offs, and outreach. Built local-first with{" "}
            <strong>explicit human approval</strong> before sending messages or spending money.{" "}
            <strong>Role Policy:</strong> Only accounts explicitly assigned <em>Archmage</em> by the founder unlock team Archmage controls; everyone else gets their own isolated personal dashboard immediately.
          </p>

          {/* 3-Step Visual Workflow Map */}
          <svg viewBox="0 0 920 88" width="100%" style={{ maxHeight: 88 }} role="img" aria-label="Kalki 3-Step Architecture">
            <rect x="6" y="10" width="275" height="68" rx="12" fill="#e4f0e9" stroke="#1b4d38" strokeWidth="1.5" />
            <text x="143" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#141f19">1. Speak or Type Naturally</text>
            <text x="143" y="58" textAnchor="middle" fontSize="11.5" fill="#526259">Calendar · Reminders · Travel · Notes</text>
            <line x1="286" y1="44" x2="320" y2="44" stroke="#1b4d38" strokeWidth="2" />
            <rect x="322" y="10" width="275" height="68" rx="12" fill="#f7f5ef" stroke="#d9dfd6" strokeWidth="1.5" />
            <text x="459" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#141f19">2. Organize in Your Space</text>
            <text x="459" y="58" textAnchor="middle" fontSize="11.5" fill="#526259">Isolated Per User · Zero Silent Egress</text>
            <line x1="602" y1="44" x2="636" y2="44" stroke="#1b4d38" strokeWidth="2" />
            <rect x="638" y="10" width="275" height="68" rx="12" fill="#fff5df" stroke="#a66c00" strokeWidth="1.5" />
            <text x="775" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#141f19">3. Human Approves First</text>
            <text x="775" y="58" textAnchor="middle" fontSize="11.5" fill="#a66c00">No auto-booking, no auto-sending</text>
          </svg>

          {/* Navigation Mode Pills */}
          <div className="merlin-actions" style={{ marginTop: 4 }}>
            <button
              type="button"
              className={`btn btn-sm ${section === "personal" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setSection("personal")}
            >
              Personal Dashboard (Username + Password)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!canUseTeamAuth}
              onClick={() => setSection("signin")}
            >
              Invited Team Sign In (Email OTP)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSection("waitlist")}
            >
              Request Team Invite / Join List
            </button>
            <button
              type="button"
              className={`btn btn-sm ${section === "guides" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setSection("guides")}
            >
              Role Guides (&lt;Name&gt;-&lt;Role&gt;)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${section === "briefs" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setSection("briefs")}
            >
              Design System &amp; Outreach Drafts
            </button>
          </div>
        </header>

        {/* Executive BI Summary First — Plain-English High-Level Overview */}
        <section className="merlin-card" aria-label="Executive BI Summary">
          <div className="merlin-row-between">
            <div>
              <h2 className="merlin-h2">Executive BI Summary (High-Level First)</h2>
              <p className="merlin-muted">
                Read these 4 boxes to get up to speed in 30 seconds before opening detailed charts, logs, or your workspace.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSection("guides")}
            >
              Find Your &lt;Name&gt;-&lt;Role&gt; Guide →
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginTop: 8 }}>
            {EXEC_BI_CARDS.map((card) => (
              <div
                key={card.label}
                style={{
                  background: "#f7f5ef",
                  border: "1px solid #d9dfd6",
                  borderRadius: 10,
                  padding: "12px 14px",
                }}
              >
                <div className="kicker" style={{ margin: 0 }}>{card.label}</div>
                <strong style={{ display: "block", marginTop: 4, fontSize: 14, color: "#141f19" }}>{card.headline}</strong>
                <p className="merlin-muted" style={{ marginTop: 6, marginBottom: 0, fontSize: 12.5 }}>{card.detail}</p>
              </div>
            ))}
          </div>

          <details style={{ marginTop: 14, borderTop: "1px solid #d9dfd6", paddingTop: 10 }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 13.5, color: "#1b4d38" }}>
              Shared Plain-English Activity Log ({SHARED_ACTIVITY_LOG.length} updates — expand to catch up anytime)
            </summary>
            <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
              {SHARED_ACTIVITY_LOG.map((entry) => (
                <div key={entry.area} className="merlin-waitlist-item" style={{ background: "#fff" }}>
                  <div className="merlin-row-between">
                    <strong>{entry.area}</strong>
                    <span className="status status--demo">{entry.when}</span>
                  </div>
                  <span className="merlin-muted">{entry.note}</span>
                </div>
              ))}
            </div>
          </details>

          <details style={{ marginTop: 12, borderTop: "1px solid #d9dfd6", paddingTop: 10 }} open>
            <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 13.5, color: "#1b4d38" }}>
              Live Team Standings ({ROSTER_STANDING_DEFAULTS.length} Members · Transparent 51% / 49% Pool + 0.0% Rows)
            </summary>
            <p className="merlin-muted" style={{ marginTop: 8 }}>
              <strong>Transparent Ownership Math:</strong>{" "}
              <code>Combined % = (First Friend 51% Floor : 0%) + (Your Approved Pts ÷ Total Approved Pts) × 49%</code>.
              First Friend shows 100.0% right now only because shipped streams, LinkedIn posts, Kalki transcripts, and hours from teammates are still being logged into the ledger below (shifting smoothly toward ~70% or 51%+ as team proofs get verified).
            </p>
            <div className="merlin-table-wrap" style={{ marginTop: 10 }}>
              <table className="merlin-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Assigned Title</th>
                    <th>Earned 49% Pool %</th>
                    <th>Combined Total %</th>
                    <th>Approved Pts</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ROSTER_STANDING_DEFAULTS.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td><span className={row.role === "owner" || row.role === "archmage" ? "status status--demo" : "status"}>{row.titleLabel}</span></td>
                      <td className="merlin-mono-meta">{row.contributionPct.toFixed(1)}% ({row.pool49Pct.toFixed(1)} pts)</td>
                      <td className="merlin-mono-meta"><strong>{(row.role === "owner" ? 51 + row.contributionPct * 0.49 : row.contributionPct * 0.49).toFixed(1)}%</strong></td>
                      <td className="merlin-mono-meta">{row.points}</td>
                      <td className="merlin-mono-meta">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <details style={{ marginTop: 12, borderTop: "1px solid #d9dfd6", paddingTop: 10 }} open>
            <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 13.5, color: "#1b4d38" }}>
              Transparent Contribution &amp; Proof Ledger (Streams · LinkedIn Posts · Kalki Transcripts · Hours)
            </summary>
            <p className="merlin-muted" style={{ marginTop: 8 }}>
              <strong>Every share counts:</strong> Going live on stream, posting on LinkedIn right now, sharing a transcript of discussing Kalki with anyone, or logging build/design hours is a recognized contribution. Log your proof below (saved locally + copyable proof pack to send the founder for official pool approval).
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!proofSummary.trim()) return;
                const parsedH = Math.max(0.25, Math.min(200, Number(proofHours) || 1));
                const next: ContributionProofItem = {
                  id: `p-${Date.now()}`,
                  member: (proofMember.trim() || activeUser?.username || "Team Member"),
                  kind: proofKind,
                  hours: parsedH,
                  summary: proofSummary.trim(),
                  proofUrl: proofUrl.trim(),
                  status: "Pending Review",
                  createdAt: new Date().toISOString().slice(0, 10),
                };
                const updated = [next, ...contribProofs];
                localStorage.setItem(CONTRIB_PROOFS_KEY, JSON.stringify(updated));
                setContribProofs(updated);
                setProofSummary("");
                setProofUrl("");
              }}
              className="merlin-form-grid"
              style={{ marginTop: 10 }}
            >
              <input
                className="merlin-input"
                placeholder="Your name (e.g. Aryan, Shruti Shivani, Anna, Ishan, Tanvi)"
                value={proofMember}
                onChange={(e) => setProofMember(e.target.value)}
              />
              <select
                className="merlin-select"
                value={proofKind}
                onChange={(e) => setProofKind(e.target.value as ContributionProofItem["kind"])}
                aria-label="Contribution Type"
              >
                <option value="Live Stream">Live Stream / Video</option>
                <option value="LinkedIn Post">LinkedIn / Social Post</option>
                <option value="Kalki Transcript">Kalki Conversation Transcript</option>
                <option value="Build / Design Hours">Build / Design Hours</option>
                <option value="Outreach">Outreach / Campus Contact</option>
              </select>
              <input
                className="merlin-input"
                type="number"
                min={0.25}
                max={200}
                step={0.25}
                placeholder="Hours / Weight"
                value={proofHours}
                onChange={(e) => setProofHours(e.target.value)}
              />
              <input
                className="merlin-input"
                placeholder="Stream URL, LinkedIn link, or short transcript note"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
              />
              <input
                className="merlin-input"
                style={{ gridColumn: "1 / -1" }}
                placeholder="Describe your stream, LinkedIn post, transcript summary, or shipped hours..."
                value={proofSummary}
                onChange={(e) => setProofSummary(e.target.value)}
                required
              />
              <div className="merlin-actions" style={{ gridColumn: "1 / -1" }}>
                <button type="submit" className="btn btn-primary btn-sm">Log Proof to My Ledger</button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    void copyText(JSON.stringify([...VERIFIED_BASE_PROOFS, ...contribProofs], null, 2)).then((ok) => {
                      if (ok) {
                        setCopiedId("proof-pack");
                        setTimeout(() => setCopiedId(null), 1800);
                      }
                    });
                  }}
                >
                  {copiedId === "proof-pack" ? "Copied Proof Pack!" : "Copy Proof JSON to Send the Founder"}
                </button>
              </div>
            </form>
            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              {[...contribProofs, ...VERIFIED_BASE_PROOFS].map((item) => (
                <div key={item.id} className="merlin-waitlist-item" style={{ background: "#fff" }}>
                  <div className="merlin-row-between">
                    <strong>{item.member} · {item.kind} ({item.hours}h)</strong>
                    <span className={item.status === "Verified Base" ? "status status--demo" : "status"}>{item.status} · {item.createdAt}</span>
                  </div>
                  <span className="merlin-muted">{item.summary}</span>
                  {item.proofUrl && <span className="merlin-mono-meta">{item.proofUrl}</span>}
                </div>
              ))}
            </div>
          </details>
        </section>

        <LiveWorkstreamsPanel showInline />

        {/* Live Charts Overview Strip (Visual Metrics) */}
        <section className="merlin-task-grid" aria-label="Visual Figures">
          <div className="merlin-card">
            <div className="merlin-row-between">
              <h2 className="merlin-h2">Personal Workspace Figures</h2>
              <span className="status status--demo">{activeUser ? `@${activeUser.username}` : "Preview"}</span>
            </div>
            <div style={{ width: "100%", height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <XAxis dataKey="metric" tick={{ fontSize: 12, fill: "#526259" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#526259" }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartSeries.map((item) => (
                      <Cell key={item.metric} fill={item.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="merlin-card">
            <div className="merlin-row-between">
              <h2 className="merlin-h2">Kalki Architecture &amp; Pool Split</h2>
              <span className="status">51% / 49% Model</span>
            </div>
            <div style={{ width: "100%", height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overviewChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#526259" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#526259" }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {overviewChartData.map((row) => (
                      <Cell key={row.stage} fill={row.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {section === "guides" ? (
          <section className="merlin-stack-lg" aria-label="Personalized Role Guides">
            <div className="merlin-card">
              <div className="merlin-row-between">
                <div>
                  <h2 className="merlin-h2">2-Page Features Guide (Plain-English + Technical) &amp; Role Guides</h2>
                  <p className="merlin-muted">
                    Start with Page 1 (Plain-English) + Page 2 (Technical) feature summary for Anna and new contributors, or grab your personal <code>&lt;Name&gt;-&lt;Role&gt;</code> sheet below.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={openFeaturesTwoPageSheet}
                >
                  Open / Print 2-Page Features PDF
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12, marginTop: 12 }}>
                <div style={{ background: "#f7f5ef", border: "1px solid #d9dfd6", borderRadius: 10, padding: "12px 14px" }}>
                  <div className="kicker" style={{ margin: 0 }}>Page 1 · Plain-English (Layman's Terms)</div>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 12.5 }}>
                    {FEATURES_2PAGE.plain.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
                <div style={{ background: "#f7f5ef", border: "1px solid #d9dfd6", borderRadius: 10, padding: "12px 14px" }}>
                  <div className="kicker" style={{ margin: 0 }}>Page 2 · Technical System Features</div>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 12.5 }}>
                    {FEATURES_2PAGE.technical.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              </div>
            </div>
            <div className="merlin-task-grid">
              {ROLE_GUIDE_CARDS.map((card) => (
                <article key={card.slug} className="merlin-card">
                  <div className="merlin-row-between">
                    <div>
                      <p className="kicker" style={{ margin: 0 }}>{card.slug}</p>
                      <h3 className="merlin-h3" style={{ marginTop: 4 }}>{card.member} — {card.roleTitle}</h3>
                    </div>
                    <span className="status">{card.track}</span>
                  </div>
                  <p className="merlin-p" style={{ fontSize: 13.5 }}>{card.summary}</p>
                  <details style={{ marginBottom: 10 }}>
                    <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 13, color: "#1b4d38" }}>
                      Read What You Need to Know &amp; First Actions
                    </summary>
                    <div style={{ marginTop: 8, fontSize: 12.5 }}>
                      <strong>Need to know:</strong>
                      <ul style={{ margin: "4px 0 8px", paddingLeft: 18 }}>
                        {card.needToKnow.map((k) => <li key={k}>{k}</li>)}
                      </ul>
                      <strong>Action steps:</strong>
                      <ol style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                        {card.actions.map((a) => <li key={a}>{a}</li>)}
                      </ol>
                    </div>
                  </details>
                  <div className="merlin-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => printRoleGuide(card)}
                    >
                      Print / Save PDF
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => downloadRoleGuideHtml(card)}
                    >
                      Download {card.slug}.html
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : section === "briefs" ? (
          <section className="merlin-stack-lg">
            <div className="merlin-card">
              <h2 className="merlin-h2">Design System &amp; Key Dashboard Elements (Awadh Seth)</h2>
              <p className="merlin-muted">
                Five calm visual elements guide the experience: Warm Parchment canvas, Forest Emerald actions, Advisory Amber approvals, Visual Workflow Strip, and Live Charts above tables.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                {DESIGN_SWATCHES.map((s) => (
                  <div key={s.token} style={{ border: "1px solid #d9dfd6", borderRadius: 10, overflow: "hidden" }}>
                    <div style={{ height: 42, background: s.hex, borderBottom: "1px solid #d9dfd6" }} />
                    <div style={{ padding: "8px 10px", fontSize: 12 }}>
                      <strong>{s.token}</strong>
                      <div className="merlin-mono-meta">{s.hex}</div>
                      <span className="merlin-muted">{s.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {OUTREACH_SNIPPETS.map((item) => (
              <div key={item.id} className="merlin-card">
                <div className="merlin-row-between">
                  <div>
                    <h3 className="merlin-h3">{item.title}</h3>
                    <p className="merlin-muted">{item.audience}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      void copyText(item.text).then((ok) => {
                        if (ok) {
                          setCopiedId(item.id);
                          setTimeout(() => setCopiedId(null), 1800);
                        }
                      });
                    }}
                  >
                    {copiedId === item.id ? "Copied!" : "Copy Draft"}
                  </button>
                </div>
                <pre style={{ margin: 0, background: "#f7f5ef", padding: 12, borderRadius: 8, fontSize: 12.5, whiteSpace: "pre-wrap" }}>
                  {item.text}
                </pre>
              </div>
            ))}
          </section>
        ) : !activeUser ? (
          <section className="merlin-task-grid">
            <div className="merlin-card">
              <div className="merlin-row-between">
                <h2 className="merlin-h2">
                  {authTab === "signup" ? "Create Your Own Personal Dashboard" : "Sign In to Personal Dashboard"}
                </h2>
                <button
                  type="button"
                  className="merlin-text-link"
                  onClick={() => {
                    setAuthError(null);
                    setAuthTab(authTab === "signup" ? "signin" : "signup");
                  }}
                >
                  {authTab === "signup" ? "Already created? Sign In" : "New here? Create Account"}
                </button>
              </div>
              <p className="merlin-muted">
                Pick any username and password to open your isolated daily workspace right here on{" "}
                <code>anurag2796.github.io/#/kalki</code>. (Stored locally in your browser; invited team members also get cloud sync via Email OTP.)
              </p>
              <form onSubmit={(e) => void handlePersonalAuth(e)} className="merlin-form">
                <input
                  type="text"
                  className="merlin-input"
                  placeholder="Username (e.g. prakhyat, kushagra, awadh)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <input
                  type="password"
                  className="merlin-input"
                  placeholder="Password (min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {authTab === "signup" && (
                  <input
                    type="text"
                    className="merlin-input"
                    placeholder="Optional label (default: Contributor / Pending Title)"
                    value={customNoteTitle}
                    onChange={(e) => setCustomNoteTitle(e.target.value)}
                  />
                )}
                {authError && <p className="merlin-error">{authError}</p>}
                <div className="merlin-actions">
                  <button type="submit" className="btn btn-primary">
                    {authTab === "signup" ? "Create & Open My Dashboard" : "Sign In"}
                  </button>
                  {hasWebAuthn && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => void handleBiometricSignIn()}
                    >
                      Unlock with Face ID / Touch ID / Windows Hello
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="merlin-card">
              <h2 className="merlin-h2">Live Host Server &amp; Team Sync</h2>
              <p className="merlin-muted">
                If you are connected to the founder&apos;s Tailscale network or custom public domain, open the hosted Python workspace directly (supports server-side SQLite + $0 local Ollama):
              </p>
              <input
                type="url"
                className="merlin-input"
                value={hostUrl}
                onChange={(e) => setHostUrl(e.target.value)}
                aria-label="Live Host Backend URL"
              />
              <div className="merlin-actions">
                <a
                  href={`${hostUrl.replace(/\/+$/, "")}/app`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Open Host /app ↗
                </a>
                <a
                  href={`${hostUrl.replace(/\/+$/, "")}/briefs`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Host Briefs ↗
                </a>
                <a
                  href={`${hostUrl.replace(/\/+$/, "")}/design`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Host Design ↗
                </a>
              </div>
              <p className="merlin-mono-meta">
                Teammate 1-Line Laptop Install (Tailscale): Ubuntu <code>curl -fsSL {hostUrl.replace(/\/+$/, "")}/download/install-kalki.sh | bash</code> · Windows PowerShell <code>irm {hostUrl.replace(/\/+$/, "")}/download/install-kalki.ps1 | iex</code>
              </p>
            </div>
          </section>
        ) : (
          <section className="merlin-stack-lg">
            <div className="merlin-card">
              <div className="merlin-row-between">
                <div>
                  <h2 className="merlin-h2">Welcome, {activeUser.username}</h2>
                  <p className="merlin-muted">
                    Title: <strong>{activeUser.title}</strong> · Browser-isolated personal workspace (Archmage tools are only unlocked for explicitly assigned Archmage accounts via Team Sign-In).
                  </p>
                  {bioMessage && <p className="merlin-status-box merlin-status-box--info" style={{ marginTop: 6 }}>{bioMessage}</p>}
                </div>
                <div className="merlin-actions">
                  {hasWebAuthn && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => void handleRegisterPasskey()}
                    >
                      {passkeys[activeUser.username] ? "Re-enroll Face ID / Touch ID" : "Enable Face ID / Touch ID"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => downloadIcs(activeUser.username, spaceData.calendar)}
                  >
                    Export .ics Calendar
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      localStorage.removeItem(SESSION_KEY);
                      setActiveUser(null);
                    }}
                  >
                    Sign Out (@{activeUser.username})
                  </button>
                </div>
              </div>
            </div>

            <div className="merlin-task-grid">
              <div className="merlin-card">
                <h3 className="merlin-h3">Today &amp; Calendar ({spaceData.calendar.length})</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!calTitle.trim()) return;
                    saveSpace({
                      ...spaceData,
                      calendar: [
                        ...spaceData.calendar,
                        { id: `c-${Date.now()}`, date: calDate, time: "10:00 AM", title: calTitle.trim(), location: "Personal" },
                      ],
                    });
                    setCalTitle("");
                  }}
                  className="merlin-form-grid"
                >
                  <input className="merlin-input" placeholder="New event..." value={calTitle} onChange={(e) => setCalTitle(e.target.value)} />
                  <input className="merlin-input" type="date" value={calDate} onChange={(e) => setCalDate(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm">Add Event</button>
                </form>
                {spaceData.calendar.map((ev) => (
                  <div key={ev.id} className="merlin-waitlist-item">
                    <div className="merlin-row-between">
                      <strong>{ev.title}</strong>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          saveSpace({
                            ...spaceData,
                            calendar: spaceData.calendar.filter((x) => x.id !== ev.id),
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                    <span className="merlin-mono-meta">{ev.date} · {ev.time}</span>
                  </div>
                ))}
              </div>

              <div className="merlin-card">
                <h3 className="merlin-h3">Daily Reminders ({spaceData.reminders.filter((r) => !r.done).length} open)</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!remTitle.trim()) return;
                    saveSpace({
                      ...spaceData,
                      reminders: [
                        ...spaceData.reminders,
                        { id: `r-${Date.now()}`, title: remTitle.trim(), when: "Today", approved: false, done: false },
                      ],
                    });
                    setRemTitle("");
                  }}
                  className="merlin-actions"
                >
                  <input className="merlin-input" style={{ flex: 1 }} placeholder="New reminder..." value={remTitle} onChange={(e) => setRemTitle(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm">Add</button>
                </form>
                {spaceData.reminders.map((r) => (
                  <div key={r.id} className="merlin-waitlist-item">
                    <strong style={{ textDecoration: r.done ? "line-through" : "none" }}>{r.title}</strong>
                    <div className="merlin-actions">
                      <button
                        type="button"
                        className={`btn btn-sm ${r.approved ? "btn-primary" : "btn-secondary"}`}
                        onClick={() =>
                          saveSpace({
                            ...spaceData,
                            reminders: spaceData.reminders.map((x) => (x.id === r.id ? { ...x, approved: !x.approved } : x)),
                          })
                        }
                      >
                        {r.approved ? "Approved ✓" : "Approve"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          saveSpace({
                            ...spaceData,
                            reminders: spaceData.reminders.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)),
                          })
                        }
                      >
                        {r.done ? "Reopen" : "Done"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          saveSpace({
                            ...spaceData,
                            reminders: spaceData.reminders.filter((x) => x.id !== r.id),
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="merlin-card">
                <h3 className="merlin-h3">Travel Advisories ({spaceData.trips.length})</h3>
                {spaceData.trips.map((t) => (
                  <div key={t.id} className="merlin-waitlist-item">
                    <strong>{t.title} ({t.month})</strong>
                    <p className="merlin-muted">{t.options}</p>
                    <button
                      type="button"
                      className={`btn btn-sm ${t.approved ? "btn-primary" : "btn-secondary"}`}
                      onClick={() =>
                        saveSpace({
                          ...spaceData,
                          trips: spaceData.trips.map((x) => (x.id === t.id ? { ...x, approved: !x.approved } : x)),
                        })
                      }
                    >
                      {t.approved ? "Plan Approved ✓" : "Approve Plan"}
                    </button>
                  </div>
                ))}
              </div>

              <div className="merlin-card">
                <h3 className="merlin-h3">My Outreach Log ({spaceData.outreach.length})</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!outTarget.trim()) return;
                    saveSpace({
                      ...spaceData,
                      outreach: [
                        { id: `o-${Date.now()}`, target: outTarget.trim(), channel: outChannel, note: "Logged today" },
                        ...spaceData.outreach,
                      ],
                    });
                    setOutTarget("");
                  }}
                  className="merlin-actions"
                >
                  <input className="merlin-input" style={{ flex: 1 }} placeholder="Person / org reached..." value={outTarget} onChange={(e) => setOutTarget(e.target.value)} />
                  <select className="merlin-select merlin-select--compact" value={outChannel} onChange={(e) => setOutChannel(e.target.value)}>
                    <option value="Email">Email</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="In Person">In Person</option>
                    <option value="CampusGroups">CampusGroups</option>
                  </select>
                  <button type="submit" className="btn btn-primary btn-sm">Log</button>
                </form>
                {spaceData.outreach.map((o) => (
                  <div key={o.id} className="merlin-waitlist-item">
                    <strong>{o.target}</strong>
                    <span className="merlin-mono-meta">{o.channel} · {o.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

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
    text: `Subject: Building Kalki at RIT — local-first personal AI ("AI like UPI")\n\nHi everyone,\n\nI'm Anurag Pandey (M.S. CS, RIT) building Kalki with fellow RIT engineers and designers. We're creating an everyday personal AI companion where your schedule, reminders, and files stay on your machine first ($0 local Ollama routing) and every external action waits for your approval.\n\nTry the live shareable portal or join our 15-20 tester sprint:\nhttps://anurag2796.github.io/#/kalki`,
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

const WORKSTREAMS = [
  { name: "GitHub Pages Multi-User Portal (#/kalki)", status: "Live", pct: 95, detail: "Username/password personal workspaces + Supabase OTP team sync" },
  { name: "Visual Charts & Figures (Recharts + SVG)", status: "Live", pct: 100, detail: "Effort pool, outreach channel bars, daily approval charts" },
  { name: "Strict Role & Archmage Gate", status: "Live", pct: 100, detail: "Only First Friend assigns Archmage seats or custom titles" },
  { name: "Team Briefs & Design System (/briefs, /design)", status: "Live", pct: 100, detail: "Awadh, Prakhyat, Kushagra, Aryan Irani & RIT group mail drafts" },
  { name: "Live Streaming & External Exports", status: "Ready Next", pct: 55, detail: "Intake script ready; OBS / HTTPS tunnel awaits host activation" },
];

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
      { id: "c1", date: new Date().toISOString().slice(0, 10), time: "10:00 AM", title: `${username}: Daily plan check-in`, location: "Personal space" },
    ],
    reminders: [
      { id: "r1", title: "Review top 3 priorities before replying externally", when: "Daily 9:00 AM", approved: false, done: false },
      { id: "r2", title: "Evening walk & hydration check", when: "Daily 6:30 PM", approved: true, done: false },
    ],
    trips: [
      { id: "t1", title: "Upcoming weekend trip comparison", month: "Next Month", options: "Flight (2h fast) · Train (scenic lower cost) · Drive (flexible)", approved: false },
    ],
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
  const [section, setSection] = useState<"personal" | "signin" | "waitlist" | "briefs">(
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
  const [showWorkstreamsModal, setShowWorkstreamsModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const avgWorkPct = Math.round(
    WORKSTREAMS.reduce((acc, w) => acc + w.pct, 0) / WORKSTREAMS.length,
  );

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
              <a href="#/" className="btn btn-secondary btn-sm">← Portfolio</a>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowWorkstreamsModal(true)}
              >
                All Tracks Live ({avgWorkPct}%)
              </button>
            </div>
          </div>

          <p className="merlin-p">
            Calm everyday assistant for schedule, daily reminders, travel trade-offs, and outreach. Built local-first with{" "}
            <strong>explicit human approval</strong> before sending messages or spending money.{" "}
            <strong>Role Policy:</strong> Only accounts explicitly assigned <em>Archmage</em> by Anurag unlock team Archmage controls; everyone else gets their own isolated personal dashboard immediately.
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
              className={`btn btn-sm ${section === "briefs" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setSection("briefs")}
            >
              Design System &amp; Outreach Drafts
            </button>
          </div>
        </header>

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

        {section === "briefs" ? (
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
                <button type="submit" className="btn btn-primary">
                  {authTab === "signup" ? "Create & Open My Dashboard" : "Sign In"}
                </button>
              </form>
            </div>

            <div className="merlin-card">
              <h2 className="merlin-h2">Live Host Server &amp; Team Sync</h2>
              <p className="merlin-muted">
                If you are connected to Anurag&apos;s Tailscale network or custom public domain, open the hosted Python workspace directly (supports server-side SQLite + $0 local Ollama):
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
                Note: On the public internet outside Tailscale, use the Personal Dashboard on this page or Invited Team Email Sign-In.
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
                </div>
                <div className="merlin-actions">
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
                    <strong>{ev.title}</strong>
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

      {/* Sticky Live Workstream Status Dock */}
      <div
        role="region"
        aria-label="Live Workstreams Status Bar"
        style={{
          position: "fixed",
          left: 16,
          right: 16,
          bottom: 12,
          zIndex: 60,
          background: "#141f19",
          color: "#f7f5ef",
          borderRadius: 12,
          padding: "10px 16px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 14px 32px rgba(20, 31, 25, 0.28)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3ddc84", display: "inline-block" }} />
          <strong style={{ fontSize: 13 }}>Kalki Live Workstreams:</strong>
          <span style={{ fontSize: 13 }}>{WORKSTREAMS.length} tracks active ({avgWorkPct}% avg progress)</span>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowWorkstreamsModal(true)}
        >
          Open Live Status Pop-Up
        </button>
      </div>

      {showWorkstreamsModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 22, 18, 0.65)",
            display: "grid",
            placeItems: "center",
            padding: 18,
            zIndex: 90,
          }}
          onClick={() => setShowWorkstreamsModal(false)}
        >
          <div
            className="merlin-card"
            style={{ maxWidth: 740, width: "100%", maxHeight: "82vh", overflow: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="merlin-row-between">
              <h2 className="merlin-h2">All Active Kalki Workstreams &amp; Status Bars</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowWorkstreamsModal(false)}
              >
                Close
              </button>
            </div>
            {WORKSTREAMS.map((w) => (
              <div key={w.name} className="merlin-waitlist-item">
                <div className="merlin-row-between">
                  <strong>{w.name}</strong>
                  <span className="status status--demo">{w.status} · {w.pct}%</span>
                </div>
                <div className="merlin-bar-track">
                  <div className="merlin-bar-fill" style={{ width: `${w.pct}%` }} />
                </div>
                <span className="merlin-muted">{w.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

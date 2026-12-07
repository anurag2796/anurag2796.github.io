import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchActivity,
  fetchSessions,
  formatMerlinError,
  getResumeUrl,
} from "../api";
import type { MerlinActivity, MerlinMember, MerlinSession } from "../types";
import { memberLabel } from "../utils";

interface ActivitySectionProps {
  members: MerlinMember[];
  onError: (msg: string) => void;
}

const ENTITY_LABELS: Record<string, string> = {
  session: "session",
  waitlist: "join request",
  invites: "invite",
  members: "Archmage record",
  member_private: "private contact details",
  contributions: "contribution",
  documents: "document",
  updates: "update",
  kb: "knowledge section",
  settings: "setting",
  links: "team link",
  access: "access checklist",
  tasks: "task",
  outreach: "outreach entry",
  people: "people record",
  transcripts: "transcript",
  notifications: "notification",
};

const ACTION_LABELS: Record<MerlinActivity["action"], string> = {
  sign_in: "Signed in",
  insert: "Added",
  update: "Changed",
  delete: "Removed",
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Short device label from a browser user-agent string, e.g. "Chrome on macOS". */
export function deviceLabel(ua: string | null | undefined): string {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox\//.test(ua)
      ? "Firefox"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Safari\//.test(ua)
          ? "Safari"
          : "Browser";
  const os = /iPhone|iPad/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Mac OS X|Macintosh/.test(ua)
        ? "macOS"
        : /Windows/.test(ua)
          ? "Windows"
          : /Linux/.test(ua)
            ? "Linux"
            : "unknown OS";
  return `${browser} on ${os}`;
}

function valueText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v.length > 80 ? `${v.slice(0, 77)}...` : v;
  return JSON.stringify(v);
}

/** Plain-text summary of one log row. Rendered as text, never as HTML. */
export function summaryText(row: MerlinActivity): string {
  const s = row.summary ?? {};
  if (row.action === "sign_in") {
    return deviceLabel(typeof s.device === "string" ? s.device : null);
  }
  if (row.action === "update") {
    const changed = Array.isArray(s.changed) ? (s.changed as unknown[]).map(String) : [];
    const next =
      s.new && typeof s.new === "object" ? (s.new as Record<string, unknown>) : {};
    return changed
      .map((k) => (k in next ? `${k} → ${valueText(next[k])}` : k))
      .join(", ");
  }
  return Object.entries(s)
    .filter(([k]) => k !== "resume_path")
    .map(([k, v]) => `${k}: ${valueText(v)}`)
    .join(" · ");
}

export function ActivitySection({ members, onError }: ActivitySectionProps) {
  const [sessions, setSessions] = useState<MerlinSession[]>([]);
  const [activity, setActivity] = useState<MerlinActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [person, setPerson] = useState<string>("all");

  const nameById = useMemo(
    () => new Map(members.map((m) => [m.user_id, memberLabel(m, m.email)])),
    [members],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, a] = await Promise.all([fetchSessions(100), fetchActivity(300)]);
      setSessions(s);
      setActivity(a);
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void load();
  }, [load]);

  function who(userId: string | null, email: string | null): string {
    if (!userId) return "Visitor (not signed in)";
    return nameById.get(userId) ?? email ?? "Unknown account";
  }

  async function openResume(path: string) {
    onError("");
    try {
      const url = await getResumeUrl(path);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      onError(formatMerlinError(err));
    }
  }

  const matches = (userId: string | null) =>
    person === "all" ||
    (person === "visitor" ? userId === null : userId === person);

  const shownSessions = sessions.filter((s) => matches(s.user_id));
  const shownActivity = activity.filter((a) => matches(a.actor));

  return (
    <section className="merlin-card">
      <div className="merlin-row-between">
        <h2 className="merlin-h2">Activity log</h2>
        <div className="merlin-actions">
          <label className="merlin-activity-filter">
            <span className="sr-only">Show activity for</span>
            <select
              className="merlin-select"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
            >
              <option value="all">Everyone</option>
              {members.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {memberLabel(m, m.email)}
                </option>
              ))}
              <option value="visitor">Visitors (join form)</option>
            </select>
          </label>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void load()}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>
      <p className="merlin-muted">
        Every sign-in and every change, with who made it and the item's ID. Only you can see this, and nobody can edit or delete it from the site.
      </p>

      <h3 className="merlin-h3">Sign-in sessions ({shownSessions.length})</h3>
      {shownSessions.length === 0 ? (
        <p className="merlin-muted">{loading ? "Loading..." : "No sessions yet."}</p>
      ) : (
        <div className="merlin-table-wrap">
          <table className="merlin-table">
            <thead>
              <tr>
                <th>Who</th>
                <th>Signed in</th>
                <th>Last seen</th>
                <th>Page loads</th>
                <th>Device</th>
              </tr>
            </thead>
            <tbody>
              {shownSessions.map((s) => (
                <tr key={s.session_id}>
                  <td>{who(s.user_id, s.email)}</td>
                  <td>{formatDateTime(s.started_at)}</td>
                  <td>{formatDateTime(s.last_seen_at)}</td>
                  <td>{s.views}</td>
                  <td title={s.user_agent ?? ""}>{deviceLabel(s.user_agent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3 className="merlin-h3">Changes ({shownActivity.length})</h3>
      {shownActivity.length === 0 ? (
        <p className="merlin-muted">{loading ? "Loading..." : "Nothing logged yet."}</p>
      ) : (
        <div className="merlin-table-wrap">
          <table className="merlin-table merlin-activity-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Who</th>
                <th>What</th>
                <th>ID</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {shownActivity.map((a) => {
                const resume =
                  typeof a.summary?.resume_path === "string"
                    ? (a.summary.resume_path as string)
                    : null;
                return (
                  <tr key={a.id}>
                    <td>{formatDateTime(a.at)}</td>
                    <td>{who(a.actor, a.actor_email)}</td>
                    <td>
                      {ACTION_LABELS[a.action]} {ENTITY_LABELS[a.entity] ?? a.entity}
                    </td>
                    <td>
                      <code className="merlin-activity-id">{a.entity_id ?? "-"}</code>
                    </td>
                    <td>
                      {summaryText(a)}
                      {resume && (
                        <>
                          {" "}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void openResume(resume)}
                            title={resume}
                          >
                            Resume
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

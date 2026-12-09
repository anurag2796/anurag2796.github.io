import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { type MerlinStandingRow } from "../../types";
import { formatStandingsPct, resolveMemberAccess } from "../../utils";
import { ROSTER_STANDING_DEFAULTS } from "../rosterDefaults";

interface StandingsTabProps {
  currentUserId: string;
  standings: MerlinStandingRow[];
  settings?: Record<string, string>;
  loading: boolean;
  error: string | null;
}

export function StandingsTab({
  currentUserId,
  standings,
  settings,
  loading,
  error,
}: StandingsTabProps) {
  const existingKeys = new Set(
    standings.map((r) => (r.display_name || "").trim().toLowerCase().split(/\s+/)[0]).filter(Boolean),
  );
  const pendingTitleById = new Map<string, string>();
  const rosterFillers: MerlinStandingRow[] = ROSTER_STANDING_DEFAULTS.filter(
    (d) => !existingKeys.has(d.name.trim().toLowerCase().split(/\s+/)[0]),
  ).map((d, idx) => {
    const uid = `pending-${idx}-${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    pendingTitleById.set(uid, d.titleLabel);
    return {
      user_id: uid,
      display_name: d.name,
      role: d.role === "owner" ? "owner" : "member",
      contribution_pct: 0,
      share_pct: 0,
      approved_points: 0,
      pending_points: 0,
      reached: 0,
      reach_target: d.reachTarget,
      people_count: 0,
    };
  });
  const displayStandings = [...standings, ...rosterFillers];

  const chartData = displayStandings.map((r) => ({
    name: (r.display_name || "Friend").slice(0, 14),
    pct: Number((Number(r.contribution_pct) || 0).toFixed(1)),
    fill: r.role === "owner" ? "#1b4d38" : "#2457d6",
  }));

  return (
    <div className="merlin-stack-lg">
      {displayStandings.length > 0 && (
        <section className="merlin-card">
          <div className="merlin-row-between">
            <h2 className="merlin-h2">Contribution Split Visual</h2>
            <span className="status">51% Floor / 49% Pool</span>
          </div>
          <div style={{ width: "100%", height: 190 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#526259" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#526259" }} />
                <Tooltip />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                  {chartData.map((row) => (
                    <Cell key={row.name} fill={row.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="merlin-card">
        <h2 className="merlin-h2">Live standings (All Team Members · Transparent Pool + 0% Rows)</h2>
        <p className="merlin-muted">
          <strong>Transparent Pool Formula:</strong> Combined Share ={" "}
          <code>(First Friend 51% Floor if Owner : 0%) + (Your Approved Pts ÷ Total Approved Pts) × 49%</code>.
          Until teammates&apos; streams, LinkedIn posts, Kalki discussion transcripts, or build hours are logged and approved, First Friend holds 100% (51% floor + 49% pool) — shifting transparently (e.g. ~70% or 51%+) as approved team contributions land.
        </p>
        <p className="merlin-notice" style={{ marginTop: 4 }}>
          <strong>What Counts Immediately in Contributions:</strong> Live streams &amp; clips, LinkedIn / social posts about Kalki, transcripts of discussing Kalki with anyone, outreach contacts, design, and coding hours.
        </p>

        <div aria-live="polite">
          {error && <p className="merlin-error">{error}</p>}
        </div>

        {loading && displayStandings.length === 0 ? (
          <p className="merlin-muted">Loading standings…</p>
        ) : displayStandings.length === 0 ? (
          <p className="merlin-muted">No standings rows yet.</p>
        ) : (
          <div className="merlin-table-wrap">
            <table className="merlin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role / Title</th>
                  <th>49% Pool % (Combined)</th>
                  <th>Approved pts</th>
                  <th>Pending pts</th>
                  <th>Outreach progress</th>
                  <th>People recorded</th>
                </tr>
              </thead>
              <tbody>
                {displayStandings.map((row) => {
                  const isSelf = row.user_id === currentUserId;
                  const access = resolveMemberAccess(
                    { user_id: row.user_id, role: row.role },
                    settings,
                  );
                  const pendingTitle = pendingTitleById.get(row.user_id);
                  const showArchBadge =
                    access.isArchmage ||
                    (pendingTitle?.toLowerCase().includes("archmage") ?? false);
                  const contribPct = Math.min(
                    100,
                    Math.max(0, Number(row.contribution_pct) || 0),
                  );
                  const reachPct =
                    row.reach_target > 0
                      ? Math.min(100, Math.max(0, (row.reached / row.reach_target) * 100))
                      : 0;

                  const combinedPct =
                    row.role === "owner"
                      ? 51 + contribPct * 0.49
                      : contribPct * 0.49;

                  return (
                    <tr
                      key={row.user_id}
                      className={isSelf ? "merlin-row-self" : undefined}
                      aria-current={isSelf ? "true" : undefined}
                    >
                      <td>
                        <strong>{row.display_name || "Friend of Kalki"}</strong>
                        {isSelf && (
                          <span className="merlin-mono-meta"> (you)</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={
                            showArchBadge ? "status status--demo" : "status"
                          }
                        >
                          {pendingTitle ?? access.titleLabel}
                        </span>
                      </td>
                      <td>
                        <div className="merlin-standings-cell">
                          <strong>
                            {formatStandingsPct(contribPct)}%{" "}
                            <span className="merlin-mono-meta">
                              ({formatStandingsPct(combinedPct)}% total)
                            </span>
                          </strong>
                          <div
                            className="merlin-bar-track merlin-bar-track--thin"
                            aria-hidden="true"
                          >
                            <div
                              className="merlin-bar-fill"
                              style={{ width: `${contribPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="merlin-mono-meta">{row.approved_points}</td>
                      <td className="merlin-mono-meta">{row.pending_points}</td>
                      <td>
                        <div className="merlin-standings-cell">
                          <span className="merlin-mono-meta">
                            {row.reached.toLocaleString()} /{" "}
                            {row.reach_target.toLocaleString()}
                          </span>
                          <div
                            className="merlin-bar-track merlin-bar-track--thin"
                            aria-hidden="true"
                          >
                            <div
                              className="merlin-bar-fill"
                              style={{ width: `${reachPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="merlin-mono-meta">{row.people_count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

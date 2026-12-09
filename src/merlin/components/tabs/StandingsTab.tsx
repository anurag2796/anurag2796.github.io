import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { type MerlinStandingRow } from "../../types";
import { formatStandingsPct, resolveMemberAccess } from "../../utils";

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
  const chartData = standings.map((r) => ({
    name: (r.display_name || "Friend").slice(0, 14),
    pct: Number((Number(r.contribution_pct) || 0).toFixed(1)),
    fill: r.role === "owner" ? "#1b4d38" : "#2457d6",
  }));

  return (
    <div className="merlin-stack-lg">
      {standings.length > 0 && (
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
        <h2 className="merlin-h2">Live standings</h2>
        <p className="merlin-muted">
          Contribution % = your approved points ÷ everyone&apos;s approved points.
          The First Friend&apos;s equity share is fixed at 51%; the other 49% is
          earned proportionally across approved contributions.
        </p>

        <div aria-live="polite">
          {error && <p className="merlin-error">{error}</p>}
        </div>

        {loading && standings.length === 0 ? (
          <p className="merlin-muted">Loading standings…</p>
        ) : standings.length === 0 ? (
          <p className="merlin-muted">No standings rows yet.</p>
        ) : (
          <div className="merlin-table-wrap">
            <table className="merlin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role / Title</th>
                  <th>Contribution %</th>
                  <th>Approved pts</th>
                  <th>Pending pts</th>
                  <th>Outreach progress</th>
                  <th>People recorded</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row) => {
                  const isSelf = row.user_id === currentUserId;
                  const access = resolveMemberAccess(
                    { user_id: row.user_id, role: row.role },
                    settings,
                  );
                  const contribPct = Math.min(
                    100,
                    Math.max(0, Number(row.contribution_pct) || 0),
                  );
                  const reachPct =
                    row.reach_target > 0
                      ? Math.min(100, Math.max(0, (row.reached / row.reach_target) * 100))
                      : 0;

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
                            access.isArchmage ? "status status--demo" : "status"
                          }
                        >
                          {access.titleLabel}
                        </span>
                      </td>
                      <td>
                        <div className="merlin-standings-cell">
                          <strong>{formatStandingsPct(contribPct)}%</strong>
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

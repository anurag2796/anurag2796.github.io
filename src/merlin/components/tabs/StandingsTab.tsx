import { ROLE_LABELS, type MerlinStandingRow } from "../../types";
import { formatStandingsPct } from "../../utils";

interface StandingsTabProps {
  currentUserId: string;
  standings: MerlinStandingRow[];
  loading: boolean;
  error: string | null;
}

export function StandingsTab({
  currentUserId,
  standings,
  loading,
  error,
}: StandingsTabProps) {
  return (
    <div className="merlin-stack-lg">
      <section className="merlin-card">
        <h2 className="merlin-h2">Live standings &amp; actual effort</h2>
        <p className="merlin-muted">
          <strong>Target Share %</strong> keeps First Friend at 51% and splits
          49% across Archmages by approved points (with a 40% First Friend floor
          if Merlin scales and First Friend ever steps back).{" "}
          <strong>Actual Effort %</strong> shows everyone&apos;s uncapped score
          (approved points ÷ total points, e.g. 95–100% vs 0–5% early on).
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
                  <th>Role</th>
                  <th>Target Share %</th>
                  <th>Actual Effort %</th>
                  <th>Approved pts</th>
                  <th>Pending pts</th>
                  <th>Outreach progress</th>
                  <th>People recorded</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row) => {
                  const isSelf = row.user_id === currentUserId;
                  const targetPct = Math.min(
                    100,
                    Math.max(0, Number(row.share_pct) || 0),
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
                        <strong>{row.display_name || "Friend of Merlin"}</strong>
                        {isSelf && (
                          <span className="merlin-mono-meta"> (you)</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={
                            row.role === "owner" ? "status status--demo" : "status"
                          }
                        >
                          {ROLE_LABELS[row.role]}
                        </span>
                      </td>
                      <td>
                        <div className="merlin-standings-cell">
                          <strong>{formatStandingsPct(targetPct)}%</strong>
                          <div
                            className="merlin-bar-track merlin-bar-track--thin"
                            aria-hidden="true"
                          >
                            <div
                              className="merlin-bar-fill"
                              style={{ width: `${targetPct}%` }}
                            />
                          </div>
                        </div>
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

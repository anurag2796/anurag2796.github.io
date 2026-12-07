import type { MerlinMember } from "../../types";
import { formatDate, memberLabel } from "../../utils";

interface TeamTabProps {
  members: MerlinMember[];
}

export function TeamTab({ members }: TeamTabProps) {
  const activeMembers = members.filter((m) => m.active);

  return (
    <div className="merlin-stack-md">
      <h2 className="merlin-h2">Team ({activeMembers.length})</h2>
      {activeMembers.length === 0 ? (
        <p className="merlin-muted">No active members yet.</p>
      ) : (
        <div className="merlin-team-grid">
          {activeMembers.map((member) => (
            <article key={member.user_id} className="merlin-card merlin-list-card">
              <div className="merlin-row-between">
                <h3 className="merlin-h3">{memberLabel(member)}</h3>
                <span
                  className={
                    member.role === "owner"
                      ? "status status--demo"
                      : "status"
                  }
                >
                  {member.role}
                </span>
              </div>

              <div className="merlin-meta-line">
                <span className="merlin-mono-meta">
                  Joined {formatDate(member.joined_at)}
                </span>
                {member.github && (
                  <a
                    href={`https://github.com/${member.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="merlin-ext-link"
                  >
                    @{member.github} ↗
                  </a>
                )}
              </div>

              {member.focus.length > 0 && (
                <div className="merlin-badge-row">
                  {member.focus.map((f) => (
                    <span key={f} className="merlin-chip-static">
                      {f}
                    </span>
                  ))}
                </div>
              )}

              {member.bio && <p className="merlin-p">{member.bio}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

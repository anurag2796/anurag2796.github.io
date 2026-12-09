import {
  type MemberRole,
  type MerlinMember,
  type MerlinMemberPrivate,
} from "../../types";
import {
  formatDate,
  githubHandle,
  githubProfileUrl,
  isValidEmail,
  memberLabel,
  resolveMemberAccess,
  safeHttpsUrl,
} from "../../utils";

interface TeamTabProps {
  members: MerlinMember[];
  currentRole: MemberRole;
  settings?: Record<string, string>;
  allPrivate: MerlinMemberPrivate[];
}

export function TeamTab({ members, currentRole, settings, allPrivate }: TeamTabProps) {
  const activeMembers = members.filter((m) => m.active);
  const privateByUserId = new Map(allPrivate.map((p) => [p.user_id, p]));

  return (
    <div className="merlin-stack-md">
      <h2 className="merlin-h2">Council &amp; Team Roster ({activeMembers.length})</h2>
      {activeMembers.length === 0 ? (
        <p className="merlin-muted">No active team members yet.</p>
      ) : (
        <div className="merlin-team-grid">
          {activeMembers.map((member) => {
            const access = resolveMemberAccess(member, settings);
            const ghHandle = githubHandle(member.github);
            const ghUrl = githubProfileUrl(member.github);
            const priv =
              currentRole === "owner"
                ? privateByUserId.get(member.user_id)
                : undefined;
            const hasOwnerPrivate = Boolean(
              priv &&
                (priv.google_email ||
                  priv.phone ||
                  priv.timezone ||
                  priv.linkedin),
            );

            return (
              <article
                key={member.user_id}
                className="merlin-card merlin-list-card"
              >
                <div className="merlin-row-between">
                  <h3 className="merlin-h3">
                    {memberLabel(member, access.titleLabel)}
                  </h3>
                  <span
                    className={
                      access.isArchmage ? "status status--demo" : "status"
                    }
                  >
                    {access.titleLabel}
                  </span>
                </div>

                <div className="merlin-meta-line">
                  {isValidEmail(member.email) ? (
                    <a
                      href={`mailto:${member.email.trim()}`}
                      className="merlin-ext-link"
                    >
                      {member.email}
                    </a>
                  ) : (
                    <span>{member.email}</span>
                  )}
                  {ghHandle && ghUrl && (
                    <a
                      href={ghUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="merlin-ext-link"
                    >
                      @{ghHandle} ↗
                    </a>
                  )}
                  <span className="merlin-mono-meta">
                    Joined {formatDate(member.joined_at)}
                  </span>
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

                {hasOwnerPrivate && priv && (
                  <dl className="merlin-team-private">
                    {priv.google_email && (
                      <div className="merlin-team-private-row">
                        <dt>Google</dt>
                        <dd>{priv.google_email}</dd>
                      </div>
                    )}
                    {priv.phone && (
                      <div className="merlin-team-private-row">
                        <dt>Phone</dt>
                        <dd>{priv.phone}</dd>
                      </div>
                    )}
                    {priv.timezone && (
                      <div className="merlin-team-private-row">
                        <dt>Timezone</dt>
                        <dd>{priv.timezone}</dd>
                      </div>
                    )}
                    {priv.linkedin && (() => {
                      const linkedinHref = safeHttpsUrl(priv.linkedin);
                      return (
                        <div className="merlin-team-private-row">
                          <dt>LinkedIn</dt>
                          <dd>
                            {linkedinHref ? (
                              <a
                                href={linkedinHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="merlin-ext-link"
                              >
                                LinkedIn ↗
                              </a>
                            ) : (
                              priv.linkedin
                            )}
                          </dd>
                        </div>
                      );
                    })()}
                  </dl>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

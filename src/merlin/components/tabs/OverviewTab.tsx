import type { MerlinKbRow, MerlinMember, MerlinUpdate } from "../../types";
import { formatDate, memberLabel } from "../../utils";
import { MarkdownContent } from "../MarkdownContent";

interface OverviewTabProps {
  updates: MerlinUpdate[];
  kb: MerlinKbRow[];
  membersById: Map<string, MerlinMember>;
}

function UpdateCard({
  update,
  membersById,
}: {
  update: MerlinUpdate;
  membersById: Map<string, MerlinMember>;
}) {
  const author = update.author ? membersById.get(update.author) : undefined;
  return (
    <article className="merlin-card merlin-update-card">
      <div className="merlin-row-between">
        <div className="merlin-badge-row">
          <span className="status">{update.kind}</span>
          {update.pinned && (
            <span className="status status--demo">pinned</span>
          )}
        </div>
        <span className="merlin-mono-meta">{formatDate(update.created_at)}</span>
      </div>
      <h3 className="merlin-h3">{update.title}</h3>
      {update.body && <MarkdownContent content={update.body} />}
      {author && (
        <p className="merlin-mono-meta">Posted by {memberLabel(author)}</p>
      )}
    </article>
  );
}

export function OverviewTab({ updates, kb, membersById }: OverviewTabProps) {
  const pinnedUpdates = updates.filter((u) => u.pinned);
  const recentUpdates = updates.filter((u) => !u.pinned);
  const sections = [...kb]
    .filter((row) => row.key !== "terms")
    .sort((a, b) => a.sort - b.sort);

  return (
    <div className="merlin-stack-lg">
      {pinnedUpdates.length > 0 && (
        <section className="merlin-stack-md">
          <h2 className="merlin-h2">Pinned updates</h2>
          <div className="merlin-stack-md">
            {pinnedUpdates.map((u) => (
              <UpdateCard key={u.id} update={u} membersById={membersById} />
            ))}
          </div>
        </section>
      )}

      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Recent updates</h2>
        {recentUpdates.length === 0 && pinnedUpdates.length === 0 ? (
          <p className="merlin-muted">No updates posted yet.</p>
        ) : recentUpdates.length === 0 ? (
          <p className="merlin-muted">No additional recent updates.</p>
        ) : (
          <div className="merlin-stack-md">
            {recentUpdates.map((u) => (
              <UpdateCard key={u.id} update={u} membersById={membersById} />
            ))}
          </div>
        )}
      </section>

      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Plan &amp; reference</h2>
        {sections.length === 0 ? (
          <p className="merlin-muted">No sections published yet.</p>
        ) : (
          <div className="merlin-stack-md">
            {sections.map((section) => (
              <article key={section.key} className="merlin-card">
                <div className="merlin-row-between">
                  <h3 className="merlin-h3">{section.title}</h3>
                  <span className="merlin-mono-meta">
                    Updated {formatDate(section.updated_at)}
                  </span>
                </div>
                <MarkdownContent content={section.body} />
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

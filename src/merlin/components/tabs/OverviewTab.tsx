import { useState } from "react";
import { formatMerlinError, setTaskStatus } from "../../api";
import {
  TASK_STATUSES,
  type LinkKind,
  type MemberRole,
  type MerlinKbRow,
  type MerlinLink,
  type MerlinMember,
  type MerlinTask,
  type MerlinUpdate,
  type TaskStatus,
} from "../../types";
import {
  brandKalki,
  formatDate,
  isTaskOverdue,
  isValidHttpsUrl,
  LINK_KIND_LABELS,
  memberLabel,
  normalizeUrl,
  safeHttpsUrl,
  TASK_STATUS_LABELS,
} from "../../utils";
import { MarkdownContent } from "../MarkdownContent";

interface OverviewTabProps {
  currentUserId: string;
  currentRole: MemberRole;
  links: MerlinLink[];
  driveFolderUrl?: string;
  tasks: MerlinTask[];
  updates: MerlinUpdate[];
  kb: MerlinKbRow[];
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
}

interface DisplayLink {
  key: string;
  title: string;
  url: string;
  kind: LinkKind;
  note: string | null;
}

const ACTIVE_TASK_GROUPS: Array<{ status: TaskStatus; label: string }> = [
  { status: "doing", label: "Doing" },
  { status: "todo", label: "To do" },
  { status: "blocked", label: "Blocked" },
];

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
      <h3 className="merlin-h3">{brandKalki(update.title)}</h3>
      {update.body && <MarkdownContent content={update.body} />}
      {author && (
        <p className="merlin-mono-meta">Posted by {memberLabel(author)}</p>
      )}
    </article>
  );
}

function TaskItem({
  task,
  assigneeLabel,
  canEditStatus,
  busy,
  onStatusChange,
}: {
  task: MerlinTask;
  assigneeLabel: string;
  canEditStatus: boolean;
  busy: boolean;
  onStatusChange: (taskId: number, status: TaskStatus) => void;
}) {
  const overdue = isTaskOverdue(task.due_on, task.status);

  return (
    <article className="merlin-card merlin-task-card">
      <div className="merlin-row-between">
        <h4 className="merlin-h3">{brandKalki(task.title)}</h4>
        {canEditStatus ? (
          <select
            aria-label={`Status for ${brandKalki(task.title)}`}
            className="merlin-select merlin-select--compact"
            value={task.status}
            disabled={busy}
            onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        ) : (
          <span className="status">{TASK_STATUS_LABELS[task.status]}</span>
        )}
      </div>

      <div className="merlin-meta-line">
        <span className="merlin-mono-meta">Assignee: {assigneeLabel}</span>
        {task.due_on && (
          <span
            className={
              overdue ? "merlin-mono-meta merlin-overdue" : "merlin-mono-meta"
            }
          >
            Due {formatDate(task.due_on)}
            {overdue ? " · overdue" : ""}
          </span>
        )}
      </div>

      {task.details && (
        <details className="merlin-task-details">
          <summary className="merlin-task-details-summary">Details</summary>
          <p className="merlin-p merlin-task-details-body">{task.details}</p>
        </details>
      )}
    </article>
  );
}

export function OverviewTab({
  currentUserId,
  currentRole,
  links,
  driveFolderUrl,
  tasks,
  updates,
  kb,
  membersById,
  onChanged,
}: OverviewTabProps) {
  const [busyTaskId, setBusyTaskId] = useState<number | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);

  const workLinks: DisplayLink[] = [...links]
    .sort((a, b) => a.sort - b.sort || a.id - b.id)
    .map((l) => ({
      key: String(l.id),
      title: l.title,
      url: l.url,
      kind: l.kind,
      note: l.note,
    }));

  if (driveFolderUrl && isValidHttpsUrl(driveFolderUrl)) {
    const normalizedDrive = normalizeUrl(driveFolderUrl);
    const alreadyListed = workLinks.some(
      (l) => normalizeUrl(l.url) === normalizedDrive,
    );
    if (!alreadyListed) {
      workLinks.push({
        key: "settings-drive",
        title: "Shared Drive",
        url: driveFolderUrl.trim(),
        kind: "drive",
        note: "Team Drive folder",
      });
    }
  }

  const kbByKey = new Map(kb.map((row) => [row.key, row]));
  const nowSection = kbByKey.get("now");
  const prioritiesSection = kbByKey.get("priorities");

  const sortedTasks = [...tasks].sort((a, b) => a.sort - b.sort || a.id - b.id);
  const doneTasks = sortedTasks.filter((t) => t.status === "done");
  const openTaskGroups = ACTIVE_TASK_GROUPS.map((g) => ({
    ...g,
    items: sortedTasks.filter((t) => t.status === g.status),
  })).filter((g) => g.items.length > 0);

  const pinnedUpdates = updates.filter((u) => u.pinned);
  const recentUpdates = updates.filter((u) => !u.pinned);
  const referenceSections = [...kb]
    .filter(
      (row) =>
        row.key !== "terms" && row.key !== "now" && row.key !== "priorities",
    )
    .sort((a, b) => a.sort - b.sort);

  async function handleTaskStatusChange(taskId: number, nextStatus: TaskStatus) {
    setTaskError(null);
    setBusyTaskId(taskId);
    try {
      await setTaskStatus(taskId, nextStatus);
      await onChanged();
    } catch (err) {
      setTaskError(formatMerlinError(err));
    } finally {
      setBusyTaskId(null);
    }
  }

  function renderTask(task: MerlinTask) {
    const assigneeLabel = task.assignee
      ? memberLabel(membersById.get(task.assignee), "Archmage")
      : "Unassigned";
    const canEditStatus =
      currentRole === "owner" || task.assignee === currentUserId;
    return (
      <TaskItem
        key={task.id}
        task={task}
        assigneeLabel={assigneeLabel}
        canEditStatus={canEditStatus}
        busy={busyTaskId === task.id}
        onStatusChange={(id, status) => void handleTaskStatusChange(id, status)}
      />
    );
  }

  return (
    <div className="merlin-stack-lg">
      {/* a. Where we work */}
      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Where we work</h2>
        {workLinks.length === 0 ? (
          <p className="merlin-muted">
            {currentRole === "owner"
              ? "Add your GitHub org, Drive folder and group chat in First Friend -> Links."
              : "No shared links added yet."}
          </p>
        ) : (
          <div className="merlin-links-grid">
            {workLinks.map((item) => {
              const safeHref = safeHttpsUrl(item.url);
              const inner = (
                <>
                  <div className="merlin-row-between">
                    <span className="status">{LINK_KIND_LABELS[item.kind]}</span>
                    {safeHref && (
                      <span className="merlin-mono-meta" aria-hidden="true">
                        ↗
                      </span>
                    )}
                  </div>
                  <strong className="merlin-link-title">{brandKalki(item.title)}</strong>
                  {item.note && <span className="merlin-muted">{brandKalki(item.note)}</span>}
                </>
              );

              return safeHref ? (
                <a
                  key={item.key}
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="merlin-card merlin-link-card"
                >
                  {inner}
                </a>
              ) : (
                <div key={item.key} className="merlin-card merlin-link-card">
                  {inner}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* b. Current state */}
      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Current state</h2>
        {nowSection ? (
          <article className="merlin-card merlin-now-card">
            <div className="merlin-row-between">
              <h3 className="merlin-h3">{brandKalki(nowSection.title)}</h3>
              <span className="merlin-mono-meta">
                Updated {formatDate(nowSection.updated_at)}
              </span>
            </div>
            <MarkdownContent content={nowSection.body} />
          </article>
        ) : (
          <p className="merlin-muted">No current state published yet.</p>
        )}
      </section>

      {/* c. To-dos & next steps */}
      <section className="merlin-stack-md">
        <h2 className="merlin-h2">To-dos &amp; next steps</h2>
        <div aria-live="polite">
          {taskError && <p className="merlin-error">{taskError}</p>}
        </div>

        {sortedTasks.length === 0 ? (
          <p className="merlin-muted">No tasks yet.</p>
        ) : (
          <div className="merlin-stack-md">
            {openTaskGroups.length === 0 ? (
              <p className="merlin-muted">All tasks are done.</p>
            ) : (
              openTaskGroups.map((group) => (
                <div key={group.status} className="merlin-stack-sm">
                  <h3 className="merlin-group-heading">
                    {group.label} ({group.items.length})
                  </h3>
                  <div className="merlin-stack-sm">
                    {group.items.map(renderTask)}
                  </div>
                </div>
              ))
            )}

            {doneTasks.length > 0 && (
              <details className="merlin-card merlin-collapse-card">
                <summary className="merlin-collapse-summary">
                  <span className="merlin-h3">Done ({doneTasks.length})</span>
                </summary>
                <div className="merlin-collapse-body merlin-stack-sm">
                  {doneTasks.map(renderTask)}
                </div>
              </details>
            )}
          </div>
        )}

        {prioritiesSection && (
          <article className="merlin-card">
            <div className="merlin-row-between">
              <h3 className="merlin-h3">Priorities</h3>
              <span className="merlin-mono-meta">
                Updated {formatDate(prioritiesSection.updated_at)}
              </span>
            </div>
            <MarkdownContent content={prioritiesSection.body} />
          </article>
        )}
      </section>

      {/* d. Pinned updates, then recent updates */}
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

      {/* e. Plan & reference */}
      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Plan &amp; reference</h2>
        {referenceSections.length === 0 ? (
          <p className="merlin-muted">No sections published yet.</p>
        ) : (
          <div className="merlin-stack-sm">
            {referenceSections.map((section) => (
              <details
                key={section.key}
                className="merlin-card merlin-collapse-card"
              >
                <summary className="merlin-collapse-summary">
                  <span className="merlin-h3">{brandKalki(section.title)}</span>
                  <span className="merlin-mono-meta">
                    Updated {formatDate(section.updated_at)}
                  </span>
                </summary>
                <div className="merlin-collapse-body">
                  <MarkdownContent content={section.body} />
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

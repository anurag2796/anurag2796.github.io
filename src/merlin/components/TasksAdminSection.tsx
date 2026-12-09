import { useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { deleteTask, formatMerlinError, saveTask } from "../api";
import {
  TASK_STATUSES,
  type MerlinMember,
  type MerlinTask,
  type TaskStatus,
} from "../types";
import {
  brandKalki,
  formatDate,
  isTaskOverdue,
  memberLabel,
  TASK_STATUS_LABELS,
  trimOrNull,
} from "../utils";

interface TasksAdminSectionProps {
  tasks: MerlinTask[];
  members: MerlinMember[];
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}

function TaskEditorRow({
  task,
  activeMembers,
  membersById,
  onChanged,
  onError,
  onNotice,
}: {
  task: MerlinTask;
  activeMembers: MerlinMember[];
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [details, setDetails] = useState(task.details ?? "");
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [assignee, setAssignee] = useState(task.assignee ?? "");
  const [dueOn, setDueOn] = useState(task.due_on ?? "");
  const [sort, setSort] = useState(String(task.sort));
  const [busy, setBusy] = useState(false);

  function startEdit() {
    setTitle(task.title);
    setDetails(task.details ?? "");
    setStatus(task.status);
    setAssignee(task.assignee ?? "");
    setDueOn(task.due_on ?? "");
    setSort(String(task.sort));
    setEditing(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    onError("");
    if (!title.trim()) {
      onError("Task title is required.");
      return;
    }
    const parsedSort = Number.parseInt(sort, 10);
    if (Number.isNaN(parsedSort)) {
      onError("Task sort order must be a whole number.");
      return;
    }

    setBusy(true);
    try {
      await saveTask({
        id: task.id,
        title: title.trim(),
        details: trimOrNull(details),
        status,
        assignee: assignee || null,
        due_on: dueOn || null,
        sort: parsedSort,
      });
      setEditing(false);
      onNotice("Task updated.");
      await onChanged();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    onError("");
    setBusy(true);
    try {
      await deleteTask(task.id);
      onNotice("Task deleted.");
      await onChanged();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  const overdue = isTaskOverdue(task.due_on, task.status);
  const assigneeName = task.assignee
    ? memberLabel(membersById.get(task.assignee), "Archmage")
    : "Unassigned";

  if (!editing) {
    return (
      <div className="merlin-inline-row">
        <div className="merlin-stack-xs">
          <div className="merlin-badge-row">
            <strong>{brandKalki(task.title)}</strong>
            <span className="status">{TASK_STATUS_LABELS[task.status]}</span>
            <span className="merlin-mono-meta">{assigneeName}</span>
            {task.due_on && (
              <span
                className={
                  overdue
                    ? "merlin-mono-meta merlin-overdue"
                    : "merlin-mono-meta"
                }
              >
                Due {formatDate(task.due_on)}
                {overdue ? " · overdue" : ""}
              </span>
            )}
            <span className="merlin-mono-meta">sort {task.sort}</span>
          </div>
          {task.details && <p className="merlin-muted">{task.details}</p>}
        </div>
        <div className="merlin-badge-row">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={busy}
            onClick={startEdit}
          >
            Edit
          </button>
          <button
            type="button"
            className="merlin-danger-link"
            disabled={busy}
            onClick={() => void handleDelete()}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="merlin-inline-editor" noValidate>
      <div className="merlin-form-grid">
        <div className="merlin-field">
          <Label htmlFor={`task-title-${task.id}`} className="merlin-label">
            Title <span className="merlin-req">*</span>
          </Label>
          <input
            id={`task-title-${task.id}`}
            type="text"
            className="merlin-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
            maxLength={200}
          />
        </div>
        <div className="merlin-field">
          <Label htmlFor={`task-status-${task.id}`} className="merlin-label">
            Status
          </Label>
          <select
            id={`task-status-${task.id}`}
            className="merlin-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            disabled={busy}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="merlin-field">
          <Label htmlFor={`task-assignee-${task.id}`} className="merlin-label">
            Assignee
          </Label>
          <select
            id={`task-assignee-${task.id}`}
            className="merlin-select"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            disabled={busy}
          >
            <option value="">Unassigned</option>
            {assignee && !activeMembers.some((m) => m.user_id === assignee) && (
              <option value={assignee}>
                {memberLabel(membersById.get(assignee), "Inactive Archmage")} (inactive)
              </option>
            )}
            {activeMembers.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {memberLabel(m, "Archmage")}
              </option>
            ))}
          </select>
        </div>
        <div className="merlin-field">
          <Label htmlFor={`task-due-${task.id}`} className="merlin-label">
            Due date
          </Label>
          <input
            id={`task-due-${task.id}`}
            type="date"
            className="merlin-input"
            value={dueOn}
            onChange={(e) => setDueOn(e.target.value)}
            disabled={busy}
          />
        </div>
        <div className="merlin-field">
          <Label htmlFor={`task-sort-${task.id}`} className="merlin-label">
            Sort order
          </Label>
          <input
            id={`task-sort-${task.id}`}
            type="number"
            className="merlin-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            disabled={busy}
          />
        </div>
      </div>

      <div className="merlin-field">
        <Label htmlFor={`task-details-${task.id}`} className="merlin-label">
          Details
        </Label>
        <textarea
          id={`task-details-${task.id}`}
          rows={3}
          className="merlin-textarea"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          disabled={busy}
          maxLength={4000}
        />
      </div>

      <div className="merlin-actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
          {busy ? "Saving…" : "Save task"}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={() => setEditing(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function TasksAdminSection({
  tasks,
  members,
  membersById,
  onChanged,
  onError,
  onNotice,
}: TasksAdminSectionProps) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [assignee, setAssignee] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [sort, setSort] = useState("10");
  const [busy, setBusy] = useState(false);

  const activeMembers = members.filter((m) => m.active);
  const sortedTasks = [...tasks].sort((a, b) => a.sort - b.sort || a.id - b.id);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    onError("");
    if (!title.trim()) {
      onError("Task title is required.");
      return;
    }
    const parsedSort = Number.parseInt(sort, 10);
    if (Number.isNaN(parsedSort)) {
      onError("Task sort order must be a whole number.");
      return;
    }

    setBusy(true);
    try {
      await saveTask({
        title: title.trim(),
        details: trimOrNull(details),
        status,
        assignee: assignee || null,
        due_on: dueOn || null,
        sort: parsedSort,
      });
      setTitle("");
      setDetails("");
      setStatus("todo");
      setAssignee("");
      setDueOn("");
      setSort("10");
      onNotice("Task added.");
      await onChanged();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="merlin-card">
      <h2 className="merlin-h2">Tasks ({tasks.length})</h2>
      <form onSubmit={handleCreate} className="merlin-form" noValidate>
        <div className="merlin-form-grid">
          <div className="merlin-field">
            <Label htmlFor="new-task-title" className="merlin-label">
              Title <span className="merlin-req">*</span>
            </Label>
            <input
              id="new-task-title"
              type="text"
              required
              className="merlin-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={busy}
              maxLength={200}
              placeholder="Ship onboarding doc"
            />
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-task-status" className="merlin-label">
              Status
            </Label>
            <select
              id="new-task-status"
              className="merlin-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              disabled={busy}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {TASK_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-task-assignee" className="merlin-label">
              Assignee
            </Label>
            <select
              id="new-task-assignee"
              className="merlin-select"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              disabled={busy}
            >
              <option value="">Unassigned</option>
              {activeMembers.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {memberLabel(m, "Archmage")}
                </option>
              ))}
            </select>
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-task-due" className="merlin-label">
              Due date
            </Label>
            <input
              id="new-task-due"
              type="date"
              className="merlin-input"
              value={dueOn}
              onChange={(e) => setDueOn(e.target.value)}
              disabled={busy}
            />
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-task-sort" className="merlin-label">
              Sort order
            </Label>
            <input
              id="new-task-sort"
              type="number"
              className="merlin-input"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              disabled={busy}
            />
          </div>
        </div>

        <div className="merlin-field">
          <Label htmlFor="new-task-details" className="merlin-label">
            Details
          </Label>
          <textarea
            id="new-task-details"
            rows={2}
            className="merlin-textarea"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            disabled={busy}
            maxLength={4000}
            placeholder="Optional context or next steps"
          />
        </div>

        <div className="merlin-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? "Adding…" : "Add task"}
          </button>
        </div>
      </form>

      {sortedTasks.length > 0 && (
        <div className="merlin-stack-sm merlin-mt">
          {sortedTasks.map((t) => (
            <TaskEditorRow
              key={t.id}
              task={t}
              activeMembers={activeMembers}
              membersById={membersById}
              onChanged={onChanged}
              onError={onError}
              onNotice={onNotice}
            />
          ))}
        </div>
      )}
    </section>
  );
}

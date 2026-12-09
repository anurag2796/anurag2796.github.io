import { useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { addContribution, deleteContribution, formatMerlinError } from "../../api";
import {
  CONTRIBUTION_CATEGORIES,
  ROLE_LABELS,
  type ContributionCategory,
  type ContributionStatus,
  type MerlinContribution,
  type MerlinEquityRow,
  type MerlinMember,
} from "../../types";
import {
  formatDate,
  isValidHttpsUrl,
  memberLabel,
  todayIsoDate,
  trimOrNull,
} from "../../utils";

interface ContributionsTabProps {
  currentUserId: string;
  contributions: MerlinContribution[];
  equity: MerlinEquityRow[];
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
}

const STATUS_CLASS: Record<ContributionStatus, string> = {
  approved: "status status--active",
  pending: "status status--prototype",
  rejected: "status status--archived",
};

export function ContributionsTab({
  currentUserId,
  contributions,
  equity,
  membersById,
  onChanged,
}: ContributionsTabProps) {
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const [occurredOn, setOccurredOn] = useState(todayIsoDate);
  const [category, setCategory] = useState<ContributionCategory>("code");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [hours, setHours] = useState("");
  const [timerRole, setTimerRole] = useState<"build" | "prompt" | "outreach" | "transcript">("build");
  const [promptQuality, setPromptQuality] = useState<"high" | "medium" | "baseline">("high");
  const [minutesWorked, setMinutesWorked] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const visible =
    filter === "mine"
      ? contributions.filter((c) => c.member_id === currentUserId)
      : contributions;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    let parsedHours: number | null = null;
    if (hours.trim()) {
      parsedHours = Number(hours);
      if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 200) {
        setError("Hours must be between 0 and 200.");
        return;
      }
    } else if (minutesWorked.trim()) {
      const mins = Number(minutesWorked);
      if (Number.isNaN(mins) || mins < 0 || mins > 12000) {
        setError("Timer minutes must be between 0 and 12,000.");
        return;
      }
      parsedHours = Number((mins / 60).toFixed(2));
    }

    if (evidenceUrl.trim() && !isValidHttpsUrl(evidenceUrl)) {
      setError("Evidence URL must start with https://");
      return;
    }

    const timerTag = `[timer=${timerRole} | quality=${promptQuality}${minutesWorked.trim() ? ` | mins=${minutesWorked.trim()}` : ""}]`;
    const mergedDetails = details.trim() ? `${timerTag}\n${details.trim()}` : timerTag;

    setSubmitting(true);
    try {
      await addContribution({
        occurred_on: occurredOn || todayIsoDate(),
        category,
        title: title.trim(),
        details: trimOrNull(mergedDetails),
        hours: parsedHours,
        evidence_url: trimOrNull(evidenceUrl),
      });
      setTitle("");
      setDetails("");
      setHours("");
      setMinutesWorked("");
      setEvidenceUrl("");
      setSuccess("Contribution logged.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    setSuccess(null);
    setDeletingId(id);
    try {
      await deleteContribution(id);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="merlin-stack-lg">
      <section className="merlin-card">
        <h2 className="merlin-h2">Indicative equity</h2>
        <p className="merlin-muted">
          Indicative only, based on approved points. Nothing is a legal grant
          until a signed agreement and a formed company exist.
        </p>

        {equity.length === 0 ? (
          <p className="merlin-muted">No active equity entries yet.</p>
        ) : (
          <div className="merlin-equity-list">
            {equity.map((row) => {
              const pct = Number(row.share_pct) || 0;
              const pts = Number(row.approved_points) || 0;
              return (
                <div key={row.user_id} className="merlin-equity-row">
                  <div className="merlin-row-between">
                    <span>
                      <strong>{row.display_name}</strong>{" "}
                      <span className="merlin-mono-meta">
                        ({ROLE_LABELS[row.role]})
                      </span>
                    </span>
                    <span className="merlin-mono-meta">
                      {pts} pts · {pct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="merlin-bar-track" aria-hidden="true">
                    <div
                      className="merlin-bar-fill"
                      style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="merlin-card">
        <h2 className="merlin-h2">Log a contribution (Timers, Prompt Quality &amp; Transcripts)</h2>
        <p className="merlin-muted">
          Track how long you &amp; Merlin worked, rate prompt quality, and attach
          consented AI or conversation transcripts (stored in Drive or the People
          tab) to support our shared Merlin research study.
        </p>
        <form onSubmit={handleSubmit} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="contrib-date" className="merlin-label">
                Date
              </Label>
              <input
                id="contrib-date"
                type="date"
                className="merlin-input"
                value={occurredOn}
                onChange={(e) => setOccurredOn(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="contrib-cat" className="merlin-label">
                Category
              </Label>
              <select
                id="contrib-cat"
                className="merlin-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as ContributionCategory)}
                disabled={submitting}
              >
                {CONTRIBUTION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="contrib-hours" className="merlin-label">
                Hours
              </Label>
              <input
                id="contrib-hours"
                type="number"
                step="0.25"
                min={0}
                max={200}
                className="merlin-input"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                disabled={submitting}
                placeholder="Optional (or use mins)"
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="contrib-mins" className="merlin-label">
                Timer (minutes)
              </Label>
              <input
                id="contrib-mins"
                type="number"
                step="5"
                min={0}
                max={12000}
                className="merlin-input"
                value={minutesWorked}
                onChange={(e) => setMinutesWorked(e.target.value)}
                disabled={submitting}
                placeholder="e.g. 45"
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="contrib-timer-role" className="merlin-label">
                Timer lane
              </Label>
              <select
                id="contrib-timer-role"
                className="merlin-select"
                value={timerRole}
                onChange={(e) => setTimerRole(e.target.value as "build" | "prompt" | "outreach" | "transcript")}
                disabled={submitting}
              >
                <option value="build">App / Core Build</option>
                <option value="prompt">Merlin Prompting</option>
                <option value="outreach">Outreach Session</option>
                <option value="transcript">Transcript / Research</option>
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="contrib-quality" className="merlin-label">
                Prompt / signal quality
              </Label>
              <select
                id="contrib-quality"
                className="merlin-select"
                value={promptQuality}
                onChange={(e) => setPromptQuality(e.target.value as "high" | "medium" | "baseline")}
                disabled={submitting}
              >
                <option value="high">High (clear spec / crisp outcome)</option>
                <option value="medium">Medium (solid iteration)</option>
                <option value="baseline">Baseline / exploratory</option>
              </select>
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="contrib-title" className="merlin-label">
              Title <span className="merlin-req">*</span>
            </Label>
            <input
              id="contrib-title"
              type="text"
              required
              className="merlin-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
              maxLength={200}
              placeholder="Short summary of what you did"
            />
          </div>

          <div className="merlin-field">
            <Label htmlFor="contrib-details" className="merlin-label">
              Details
            </Label>
            <textarea
              id="contrib-details"
              rows={3}
              className="merlin-textarea"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              disabled={submitting}
              maxLength={4000}
            />
          </div>

          <div className="merlin-field">
            <Label htmlFor="contrib-url" className="merlin-label">
              Evidence link
            </Label>
            <input
              id="contrib-url"
              type="url"
              className="merlin-input"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              disabled={submitting}
              placeholder="https://..."
            />
          </div>

          <div aria-live="polite">
            {error && <p className="merlin-error">{error}</p>}
            {success && (
              <p className="merlin-status-box merlin-status-box--ok">{success}</p>
            )}
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting…" : "Log contribution"}
            </button>
          </div>
        </form>
      </section>

      <section className="merlin-stack-md">
        <div className="merlin-row-between">
          <h2 className="merlin-h2">Contribution log</h2>
          <div className="merlin-segmented" role="group" aria-label="Filter contributions">
            <button
              type="button"
              className={`merlin-seg-btn${filter === "all" ? " is-active" : ""}`}
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
            >
              All ({contributions.length})
            </button>
            <button
              type="button"
              className={`merlin-seg-btn${filter === "mine" ? " is-active" : ""}`}
              aria-pressed={filter === "mine"}
              onClick={() => setFilter("mine")}
            >
              Mine (
              {contributions.filter((c) => c.member_id === currentUserId).length})
            </button>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="merlin-muted">No contributions to show.</p>
        ) : (
          <div className="merlin-stack-sm">
            {visible.map((c) => {
              const member = membersById.get(c.member_id);
              const canDelete =
                c.member_id === currentUserId &&
                c.status === "pending" &&
                c.source === "member";

              return (
                <article key={c.id} className="merlin-card merlin-list-card">
                  <div className="merlin-row-between">
                    <div className="merlin-badge-row">
                      <span className={STATUS_CLASS[c.status]}>{c.status}</span>
                      <span className="status">{c.category}</span>
                      {c.points !== null && (
                        <span className="merlin-mono-meta">{c.points} pts</span>
                      )}
                      {c.hours !== null && (
                        <span className="merlin-mono-meta">{c.hours}h</span>
                      )}
                    </div>
                    <span className="merlin-mono-meta">
                      {formatDate(c.occurred_on)}
                    </span>
                  </div>

                  <h3 className="merlin-h3">{c.title}</h3>
                  <p className="merlin-mono-meta">By {memberLabel(member)}</p>

                  {c.details && <p className="merlin-p">{c.details}</p>}

                  {c.review_note && (
                    <p className="merlin-review-note">
                      Review note: {c.review_note}
                    </p>
                  )}

                  <div className="merlin-row-between">
                    <div>
                      {c.evidence_url && isValidHttpsUrl(c.evidence_url) && (
                        <a
                          href={c.evidence_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="merlin-ext-link"
                        >
                          View evidence ↗
                        </a>
                      )}
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        className="merlin-danger-link"
                        disabled={deletingId === c.id}
                        onClick={() => void handleDelete(c.id)}
                      >
                        {deletingId === c.id ? "Deleting…" : "Delete"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

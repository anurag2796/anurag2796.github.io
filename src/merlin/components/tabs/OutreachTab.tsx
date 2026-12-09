import { useMemo, useState, type FormEvent } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Label } from "@/components/ui/label";
import { addOutreach, deleteOutreach, formatMerlinError } from "../../api";
import {
  OUTREACH_CHANNELS,
  OUTREACH_OUTCOMES,
  type MemberRole,
  type MerlinMember,
  type MerlinOutreach,
  type MerlinStandingRow,
  type OutreachChannel,
  type OutreachOutcome,
} from "../../types";
import {
  formatDate,
  isValidHttpsUrl,
  memberLabel,
  OUTREACH_CHANNEL_LABELS,
  OUTREACH_OUTCOME_LABELS,
  safeHttpsUrl,
  todayIsoDate,
  trimOrNull,
} from "../../utils";

interface OutreachTabProps {
  currentUserId: string;
  currentRole: MemberRole;
  outreach: MerlinOutreach[];
  standings: MerlinStandingRow[];
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
}

const OUTCOME_CLASS: Record<OutreachOutcome, string> = {
  sent: "status",
  replied: "status status--prototype",
  meeting: "status status--prototype",
  interested: "status status--demo",
  declined: "status status--archived",
  sponsored: "status status--active",
  other: "status",
};

function formatSponsor(row: MerlinOutreach): string {
  const parts: string[] = [];
  if (row.sponsor_name) parts.push(row.sponsor_name);
  if (row.sponsor_amount !== null && row.sponsor_amount !== undefined) {
    const amt = Number(row.sponsor_amount);
    const amountLabel = Number.isFinite(amt) ? amt.toLocaleString() : String(row.sponsor_amount);
    parts.push(
      row.sponsor_currency ? `${row.sponsor_currency} ${amountLabel}` : amountLabel,
    );
  } else if (row.sponsor_currency) {
    parts.push(row.sponsor_currency);
  }
  return parts.length > 0 ? parts.join(" · ") : "—";
}

export function OutreachTab({
  currentUserId,
  currentRole,
  outreach,
  standings,
  membersById,
  onChanged,
}: OutreachTabProps) {
  const [occurredOn, setOccurredOn] = useState(todayIsoDate);
  const [channel, setChannel] = useState<OutreachChannel>("linkedin");
  const [peopleReached, setPeopleReached] = useState("1");
  const [audience, setAudience] = useState("");
  const [outcome, setOutcome] = useState<OutreachOutcome>("sent");
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorAmount, setSponsorAmount] = useState("");
  const [sponsorCurrency, setSponsorCurrency] = useState("USD");
  const [details, setDetails] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const ownStanding = standings.find((s) => s.user_id === currentUserId);
  const reached =
    ownStanding?.reached ??
    outreach
      .filter((r) => r.member_id === currentUserId)
      .reduce((sum, r) => sum + (Number(r.people_reached) || 0), 0);
  const target =
    ownStanding?.reach_target && ownStanding.reach_target > 0
      ? ownStanding.reach_target
      : currentRole === "owner"
        ? 10000
        : 2000;
  const progressPct = target > 0 ? Math.min(100, Math.max(0, (reached / target) * 100)) : 0;
  const highSignalOutcomes = new Set<OutreachOutcome>([
    "replied",
    "meeting",
    "interested",
    "sponsored",
  ]);
  const ownRows = outreach.filter((r) => r.member_id === currentUserId);
  const replyBatches = ownRows.filter((r) => highSignalOutcomes.has(r.outcome)).length;
  const replyPeople = ownRows
    .filter((r) => highSignalOutcomes.has(r.outcome))
    .reduce((sum, r) => sum + (Number(r.people_reached) || 0), 0);
  const sponsoredCount = ownRows.filter((r) => r.outcome === "sponsored").length;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedPeople = Number.parseInt(peopleReached, 10);
    if (
      !peopleReached.trim() ||
      Number.isNaN(parsedPeople) ||
      parsedPeople < 1 ||
      parsedPeople > 100000 ||
      String(parsedPeople) !== peopleReached.trim()
    ) {
      setError("People reached must be a whole number from 1 to 100,000.");
      return;
    }

    if (!audience.trim()) {
      setError("Please describe who you reached out to.");
      return;
    }

    let finalSponsorName: string | null = null;
    let finalSponsorAmount: number | null = null;
    let finalSponsorCurrency: string | null = null;

    if (outcome === "sponsored") {
      finalSponsorName = trimOrNull(sponsorName);
      if (!finalSponsorName) {
        setError("Sponsor name is required when outcome is sponsored.");
        return;
      }
      if (sponsorAmount.trim()) {
        const amt = Number(sponsorAmount);
        if (Number.isNaN(amt) || amt < 0) {
          setError("Sponsor amount must be 0 or greater.");
          return;
        }
        finalSponsorAmount = amt;
      }
      const cleanedCurrency = sponsorCurrency.trim().toUpperCase();
      if (cleanedCurrency) {
        if (!/^[A-Z]{3}$/.test(cleanedCurrency)) {
          setError("Currency must be 3 uppercase letters (for example USD).");
          return;
        }
        finalSponsorCurrency = cleanedCurrency;
      } else if (finalSponsorAmount !== null) {
        setError("Currency is required when a sponsor amount is entered.");
        return;
      }
    }

    if (evidenceUrl.trim() && !isValidHttpsUrl(evidenceUrl)) {
      setError("Evidence link must start with https://");
      return;
    }

    setSubmitting(true);
    try {
      await addOutreach({
        occurred_on: occurredOn || todayIsoDate(),
        channel,
        people_reached: parsedPeople,
        audience: audience.trim(),
        outcome,
        sponsor_name: finalSponsorName,
        sponsor_amount: finalSponsorAmount,
        sponsor_currency: finalSponsorCurrency,
        details: trimOrNull(details),
        evidence_url: trimOrNull(evidenceUrl),
      });
      setPeopleReached("1");
      setAudience("");
      setOutcome("sent");
      setSponsorName("");
      setSponsorAmount("");
      setSponsorCurrency("USD");
      setDetails("");
      setEvidenceUrl("");
      setSuccess("Outreach batch logged.");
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
      await deleteOutreach(id);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setDeletingId(null);
    }
  }

  const channelChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of outreach) {
      const label = OUTREACH_CHANNEL_LABELS[row.channel] || row.channel;
      map.set(label, (map.get(label) || 0) + (Number(row.people_reached) || 0));
    }
    return Array.from(map.entries())
      .map(([channelLabel, total]) => ({ channelLabel, total }))
      .slice(0, 6);
  }, [outreach]);

  return (
    <div className="merlin-stack-lg">
      <section className="merlin-card">
        <div className="merlin-row-between">
          <h2 className="merlin-h2">Your outreach target</h2>
          <span className="merlin-mono-meta">
            {reached.toLocaleString()} / {target.toLocaleString()} people (
            {progressPct.toFixed(1)}%)
          </span>
        </div>
        <div className="merlin-bar-track" aria-hidden="true">
          <div className="merlin-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="merlin-muted">
          Log every sponsorship or support outreach batch. Real replies,
          meetings, and sponsors weigh far more than unanswered cold sends (e.g.
          5 genuine replies beat 1,000 unanswered emails).
        </p>
        {channelChartData.length > 0 && (
          <div style={{ width: "100%", height: 170, marginTop: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <XAxis dataKey="channelLabel" tick={{ fontSize: 12, fill: "#526259" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#526259" }} />
                <Tooltip />
                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                  {channelChartData.map((row) => (
                    <Cell key={row.channelLabel} fill="#1b4d38" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="merlin-signal-strip">
          <span className="status status--prototype">
            Replies / Meetings / Sponsors: {replyBatches} batches ({replyPeople.toLocaleString()} people)
          </span>
          <span className="status status--active">
            Sponsored: {sponsoredCount}
          </span>
        </div>
      </section>

      <section className="merlin-card">
        <h2 className="merlin-h2">Log outreach</h2>
        <form onSubmit={handleSubmit} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="out-date" className="merlin-label">
                Date <span className="merlin-req">*</span>
              </Label>
              <input
                id="out-date"
                type="date"
                required
                className="merlin-input"
                value={occurredOn}
                onChange={(e) => setOccurredOn(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="out-channel" className="merlin-label">
                Channel <span className="merlin-req">*</span>
              </Label>
              <select
                id="out-channel"
                className="merlin-select"
                value={channel}
                onChange={(e) => setChannel(e.target.value as OutreachChannel)}
                disabled={submitting}
              >
                {OUTREACH_CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {OUTREACH_CHANNEL_LABELS[ch]}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="out-people" className="merlin-label">
                People reached <span className="merlin-req">*</span>
              </Label>
              <input
                id="out-people"
                type="number"
                min={1}
                max={100000}
                step={1}
                required
                className="merlin-input"
                value={peopleReached}
                onChange={(e) => setPeopleReached(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="out-outcome" className="merlin-label">
                Outcome <span className="merlin-req">*</span>
              </Label>
              <select
                id="out-outcome"
                className="merlin-select"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value as OutreachOutcome)}
                disabled={submitting}
              >
                {OUTREACH_OUTCOMES.map((o) => (
                  <option key={o} value={o}>
                    {OUTREACH_OUTCOME_LABELS[o]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="out-audience" className="merlin-label">
              Audience / whom you reached <span className="merlin-req">*</span>
            </Label>
            <input
              id="out-audience"
              type="text"
              required
              className="merlin-input"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              disabled={submitting}
              maxLength={300}
              placeholder="Seed angels, university labs, AI newsletter readers..."
            />
          </div>

          {outcome === "sponsored" && (
            <div className="merlin-form-grid">
              <div className="merlin-field">
                <Label htmlFor="out-sponsor-name" className="merlin-label">
                  Sponsor name <span className="merlin-req">*</span>
                </Label>
                <input
                  id="out-sponsor-name"
                  type="text"
                  required
                  className="merlin-input"
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  disabled={submitting}
                  maxLength={200}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="out-sponsor-amount" className="merlin-label">
                  Sponsor amount
                </Label>
                <input
                  id="out-sponsor-amount"
                  type="number"
                  min={0}
                  step="any"
                  className="merlin-input"
                  value={sponsorAmount}
                  onChange={(e) => setSponsorAmount(e.target.value)}
                  disabled={submitting}
                  placeholder="Optional"
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="out-sponsor-currency" className="merlin-label">
                  Currency (3 letters)
                </Label>
                <input
                  id="out-sponsor-currency"
                  type="text"
                  className="merlin-input"
                  value={sponsorCurrency}
                  onChange={(e) => setSponsorCurrency(e.target.value.toUpperCase())}
                  disabled={submitting}
                  maxLength={3}
                  placeholder="USD"
                />
              </div>
            </div>
          )}

          <div className="merlin-field">
            <Label htmlFor="out-details" className="merlin-label">
              Details
            </Label>
            <textarea
              id="out-details"
              rows={2}
              className="merlin-textarea"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              disabled={submitting}
              maxLength={2000}
              placeholder="What you sent and what came of it (optional)"
            />
          </div>

          <div className="merlin-field">
            <Label htmlFor="out-evidence" className="merlin-label">
              Evidence link
            </Label>
            <input
              id="out-evidence"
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
              {submitting ? "Logging…" : "Log outreach"}
            </button>
          </div>
        </form>
      </section>

      <section className="merlin-card">
        <h2 className="merlin-h2">All outreach ({outreach.length})</h2>
        {outreach.length === 0 ? (
          <p className="merlin-muted">No outreach logged yet.</p>
        ) : (
          <div className="merlin-table-wrap">
            <table className="merlin-table">
              <thead>
                <tr>
                  <th>Who</th>
                  <th>Date</th>
                  <th>Channel</th>
                  <th>People</th>
                  <th>Audience</th>
                  <th>Outcome</th>
                  <th>Sponsor</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {outreach.map((row) => {
                  const who = membersById.get(row.member_id);
                  const isOwn = row.member_id === currentUserId;
                  const safeEvidence = safeHttpsUrl(row.evidence_url);

                  return (
                    <tr key={row.id}>
                      <td>{memberLabel(who)}</td>
                      <td className="merlin-mono-meta">
                        {formatDate(row.occurred_on)}
                      </td>
                      <td>
                        <span className="status">
                          {OUTREACH_CHANNEL_LABELS[row.channel] ?? row.channel}
                        </span>
                      </td>
                      <td className="merlin-mono-meta">
                        {Number(row.people_reached).toLocaleString()}
                      </td>
                      <td>
                        <div>{row.audience}</div>
                        {row.details && (
                          <div className="merlin-muted">{row.details}</div>
                        )}
                        {safeEvidence && (
                          <a
                            href={safeEvidence}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="merlin-ext-link"
                          >
                            Evidence ↗
                          </a>
                        )}
                      </td>
                      <td>
                        <span className={OUTCOME_CLASS[row.outcome] ?? "status"}>
                          {OUTREACH_OUTCOME_LABELS[row.outcome] ?? row.outcome}
                        </span>
                      </td>
                      <td>
                        {row.outcome === "sponsored" ||
                        row.sponsor_name ||
                        row.sponsor_amount !== null
                          ? formatSponsor(row)
                          : "—"}
                      </td>
                      <td>
                        {isOwn && (
                          <button
                            type="button"
                            className="merlin-danger-link"
                            disabled={deletingId === row.id}
                            onClick={() => void handleDelete(row.id)}
                          >
                            {deletingId === row.id ? "Deleting…" : "Delete"}
                          </button>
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
    </div>
  );
}

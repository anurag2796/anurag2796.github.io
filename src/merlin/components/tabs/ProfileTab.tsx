import { useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { formatMerlinError, signOut, updateOwnPublicProfile } from "../../api";
import { ROLE_LABELS, type MerlinMember, type MerlinMemberPrivate } from "../../types";
import { formatDate, trimOrNull } from "../../utils";
import { FocusChips } from "../FocusChips";

interface ProfileTabProps {
  member: MerlinMember;
  ownPrivate: MerlinMemberPrivate | null;
  onChanged: () => Promise<void>;
}

export function ProfileTab({ member, ownPrivate, onChanged }: ProfileTabProps) {
  const [displayName, setDisplayName] = useState(member.display_name ?? "");
  const [github, setGithub] = useState(member.github ?? "");
  const [focus, setFocus] = useState<string[]>(member.focus ?? []);
  const [bio, setBio] = useState(member.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!displayName.trim()) {
      setError("Display name is required.");
      return;
    }

    setSaving(true);
    try {
      await updateOwnPublicProfile(member.user_id, {
        display_name: displayName.trim(),
        github: trimOrNull(github),
        focus,
        bio: trimOrNull(bio),
      });
      setSuccess("Profile updated.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSaving(false);
    }
  }

  const privateFields: Array<{ label: string; value: string | number | null | undefined }> =
    ownPrivate
      ? [
          { label: "Legal name", value: ownPrivate.legal_name },
          { label: "Google Drive email", value: ownPrivate.google_email },
          { label: "Other emails", value: ownPrivate.other_emails },
          { label: "Phone", value: ownPrivate.phone },
          { label: "Country", value: ownPrivate.country },
          { label: "Time zone", value: ownPrivate.timezone },
          { label: "LinkedIn", value: ownPrivate.linkedin },
          { label: "Hours per week", value: ownPrivate.hours_per_week },
          { label: "Commitment (months)", value: ownPrivate.commitment_months },
          { label: "What you want to do", value: ownPrivate.wants_to_do },
          { label: "Skills", value: ownPrivate.skills },
          { label: "Employer contract / side projects", value: ownPrivate.employer_ip_conflict },
          { label: "Visa / work-permit limits", value: ownPrivate.visa_work_limits },
          { label: "Competing work", value: ownPrivate.competing_work },
          { label: "Prior work staying yours", value: ownPrivate.prior_ip },
          { label: "Equity expectation", value: ownPrivate.equity_expectation },
        ]
      : [];

  return (
    <div className="merlin-stack-lg">
      <section className="merlin-card">
        <div className="merlin-row-between">
          <div>
            <h2 className="merlin-h2">Public profile</h2>
            <p className="merlin-mono-meta">
              {member.email} · {ROLE_LABELS[member.role]} · joined{" "}
              {formatDate(member.joined_at)}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              void signOut().catch((err) => setError(formatMerlinError(err)));
            }}
          >
            Sign out
          </button>
        </div>

        <form onSubmit={handleSave} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="prof-name" className="merlin-label">
                Display name <span className="merlin-req">*</span>
              </Label>
              <input
                id="prof-name"
                type="text"
                required
                className="merlin-input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={saving}
                maxLength={80}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="prof-github" className="merlin-label">
                GitHub username
              </Label>
              <input
                id="prof-github"
                type="text"
                className="merlin-input"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                disabled={saving}
                maxLength={39}
              />
            </div>
          </div>

          <div className="merlin-field">
            <span className="merlin-label">Focus areas</span>
            <FocusChips selected={focus} onChange={setFocus} disabled={saving} />
          </div>

          <div className="merlin-field">
            <Label htmlFor="prof-bio" className="merlin-label">
              Bio
            </Label>
            <textarea
              id="prof-bio"
              rows={3}
              className="merlin-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={saving}
              maxLength={1000}
            />
          </div>

          <div aria-live="polite">
            {error && <p className="merlin-error">{error}</p>}
            {success && (
              <p className="merlin-status-box merlin-status-box--ok">{success}</p>
            )}
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>

      <section className="merlin-card">
        <h2 className="merlin-h2">Private details (read-only)</h2>
        <p className="merlin-muted">
          Only you and Merlin&apos;s First Friend can see this information. Terms
          accepted:{" "}
          {member.terms_version ?? "—"} ({formatDate(member.terms_accepted_at)}).
        </p>

        {!ownPrivate ? (
          <p className="merlin-muted">No private onboarding details recorded.</p>
        ) : (
          <dl className="merlin-dl">
            {privateFields.map((item) => (
              <div key={item.label} className="merlin-dl-row">
                <dt>{item.label}</dt>
                <dd>{item.value !== null && item.value !== undefined && item.value !== "" ? String(item.value) : "—"}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </div>
  );
}

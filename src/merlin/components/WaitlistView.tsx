import { useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { formatMerlinError, joinWaitlist } from "../api";
import { isMerlinConfigured } from "../config";
import { isValidEmail } from "../utils";

interface WaitlistViewProps {
  onGoToSignIn: () => void;
}

export function WaitlistView({ onGoToSignIn }: WaitlistViewProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disabled = !isMerlinConfigured || submitting;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isMerlinConfigured) return;

    setError(null);
    if (!email.trim() || !isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await joinWaitlist(email, name, note);
      setSubmitted(true);
      setEmail("");
      setName("");
      setNote("");
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-auth-wrap">
        <header className="merlin-auth-head">
          <p className="kicker">MERLIN</p>
          <h1 className="merlin-h1">Merlin</h1>
          <p className="merlin-lead">A private AI partner. Join the waitlist.</p>
        </header>

        <section className="merlin-card">
          {!isMerlinConfigured && (
            <p className="merlin-notice" role="status">
              The waitlist opens soon.
            </p>
          )}

          {submitted ? (
            <div className="merlin-status-box merlin-status-box--ok" aria-live="polite">
              <p>You&apos;re on the list. We&apos;ll be in touch.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="merlin-form" noValidate>
              <div className="merlin-field">
                <Label htmlFor="wl-email" className="merlin-label">
                  Email <span className="merlin-req">*</span>
                </Label>
                <input
                  id="wl-email"
                  type="email"
                  required
                  autoComplete="email"
                  className="merlin-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={disabled}
                  placeholder="you@example.com"
                  maxLength={254}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-name" className="merlin-label">
                  Name
                </Label>
                <input
                  id="wl-name"
                  type="text"
                  autoComplete="name"
                  className="merlin-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={disabled}
                  placeholder="Optional"
                  maxLength={120}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-note" className="merlin-label">
                  Note
                </Label>
                <textarea
                  id="wl-note"
                  rows={3}
                  className="merlin-textarea"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={disabled}
                  placeholder="Anything you'd like us to know"
                  maxLength={1000}
                />
              </div>

              <div aria-live="polite">
                {error && <p className="merlin-error">{error}</p>}
              </div>

              <div className="merlin-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={disabled}
                >
                  {submitting ? "Joining…" : "Join waitlist"}
                </button>
              </div>
            </form>
          )}
        </section>

        <div className="merlin-auth-foot">
          {isMerlinConfigured ? (
            <button
              type="button"
              className="merlin-text-link"
              onClick={onGoToSignIn}
            >
              Member sign in
            </button>
          ) : (
            <span className="merlin-muted">Member sign in</span>
          )}
        </div>
      </div>
    </div>
  );
}

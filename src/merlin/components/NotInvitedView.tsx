import { useState } from "react";
import { formatMerlinError, joinWaitlist, signOut } from "../api";

interface NotInvitedViewProps {
  email: string;
}

export function NotInvitedView({ email }: NotInvitedViewProps) {
  const [busy, setBusy] = useState(false);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleJoinWaitlist() {
    setError(null);
    setBusy(true);
    try {
      await joinWaitlist(email);
      setJoined(true);
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setError(null);
    setBusy(true);
    try {
      await signOut();
    } catch (err) {
      setError(formatMerlinError(err));
      setBusy(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-auth-wrap">
        <header className="merlin-auth-head">
          <p className="kicker">MERLIN</p>
          <h1 className="merlin-h1">Account not invited yet</h1>
        </header>

        <section className="merlin-card">
          <p className="merlin-p">
            You&apos;re signed in as <strong>{email}</strong>, but this account
            isn&apos;t on the member list yet.
          </p>

          <div aria-live="polite" className="merlin-stack-sm">
            {joined && (
              <p className="merlin-status-box merlin-status-box--ok">
                You&apos;re on the list. We&apos;ll be in touch.
              </p>
            )}
            {error && <p className="merlin-error">{error}</p>}
          </div>

          <div className="merlin-actions">
            {!joined && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={handleJoinWaitlist}
              >
                {busy ? "Joining…" : "Join the waitlist"}
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

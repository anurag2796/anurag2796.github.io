import { useState } from "react";
import { formatMerlinError, signOut } from "../api";

interface NotInvitedViewProps {
  email: string;
}

export function NotInvitedView({ email }: NotInvitedViewProps) {
  const [busyAction, setBusyAction] = useState<"join" | "signout" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runSignOut(action: "join" | "signout") {
    setError(null);
    setBusyAction(action);
    try {
      await signOut();
    } catch (err) {
      setError(formatMerlinError(err));
      setBusyAction(null);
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
          <p className="merlin-muted">
            To request an invite, sign out and complete the join form.
          </p>

          <div aria-live="polite" className="merlin-stack-sm">
            {error && <p className="merlin-error">{error}</p>}
          </div>

          <div className="merlin-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busyAction !== null}
              onClick={() => void runSignOut("join")}
            >
              {busyAction === "join" ? "Opening…" : "Go to join form"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busyAction !== null}
              onClick={() => void runSignOut("signout")}
            >
              {busyAction === "signout" ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

import { useEffect, useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import {
  fetchEnabledProviders,
  formatMerlinError,
  sendSignInOtp,
  signInWithProvider,
  verifySignInOtp,
  type OAuthProvider,
} from "../api";

const PROVIDER_LABELS: Record<OAuthProvider, string> = {
  google: "Continue with Google",
  github: "Continue with GitHub",
  facebook: "Continue with Facebook",
};

interface SignInViewProps {
  onBackToWaitlist: () => void;
  onSignedIn: () => void;
  initialError?: string | null;
}

export function SignInView({
  onBackToWaitlist,
  onSignedIn,
  initialError = null,
}: SignInViewProps) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [info, setInfo] = useState<string | null>(null);
  const [providers, setProviders] = useState<OAuthProvider[]>([]);

  useEffect(() => {
    let live = true;
    fetchEnabledProviders().then((list) => {
      if (live) setProviders(list);
    });
    return () => {
      live = false;
    };
  }, []);

  async function handleProvider(provider: OAuthProvider) {
    setError(null);
    setBusy(true);
    try {
      await signInWithProvider(provider);
    } catch (err) {
      setError(formatMerlinError(err));
      setBusy(false);
    }
  }

  async function handleSendEmail(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setBusy(true);
    try {
      await sendSignInOtp(email);
      setStep("otp");
      setInfo(
        "Check your email. Open the link on this device, or type the 6-digit code here.",
      );
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyCode(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const cleaned = code.trim();
    if (!cleaned) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    setBusy(true);
    try {
      await verifySignInOtp(email, cleaned);
      onSignedIn();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-auth-wrap">
        <header className="merlin-auth-head">
          <p className="kicker">KALKI</p>
          <h1 className="merlin-h1">Team Member Sign In</h1>
          <p className="merlin-lead">
            Sign in with the email address explicitly allowlisted by First Friend.
          </p>
          <p className="merlin-notice" style={{ marginTop: 10 }}>
            <strong>Heads up on Waitlist vs Email OTP:</strong> Joining the Waitlist only saves your row in SQL (it does not auto-send an email). Supabase&apos;s default built-in mailer is also rate-limited (<code>HTTP 429 Too many attempts</code>) until custom SMTP is configured by the founder. Use{" "}
            <strong>Personal Dashboard (Username + Password or Biometric Passkey)</strong> for instant access anytime.
          </p>
        </header>

        <section className="merlin-card">
          {step === "email" && providers.length > 0 && (
            <div className="merlin-oauth">
              {providers.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="btn btn-secondary merlin-oauth-btn"
                  disabled={busy}
                  onClick={() => handleProvider(p)}
                >
                  {PROVIDER_LABELS[p]}
                </button>
              ))}
              <p className="merlin-oauth-or">or use a code sent to your email</p>
            </div>
          )}
          {step === "email" ? (
            <form onSubmit={handleSendEmail} className="merlin-form" noValidate>
              <div className="merlin-field">
                <Label htmlFor="signin-email" className="merlin-label">
                  Email
                </Label>
                <input
                  id="signin-email"
                  type="email"
                  required
                  autoComplete="email"
                  className="merlin-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                  placeholder="you@example.com"
                />
              </div>

              <div aria-live="polite">
                {error && <p className="merlin-error">{error}</p>}
              </div>

              <div className="merlin-actions">
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? "Sending…" : "Send sign-in link"}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="merlin-form" noValidate>
              <div aria-live="polite">
                {info && (
                  <p className="merlin-status-box merlin-status-box--info">{info}</p>
                )}
              </div>

              <div className="merlin-field">
                <Label htmlFor="signin-code" className="merlin-label">
                  6-digit code for {email}
                </Label>
                <input
                  id="signin-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="merlin-input merlin-input--code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={busy}
                  placeholder="123456"
                  maxLength={12}
                />
              </div>

              <div aria-live="polite">
                {error && <p className="merlin-error">{error}</p>}
              </div>

              <div className="merlin-actions">
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? "Verifying…" : "Verify code"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={() => {
                    setStep("email");
                    setCode("");
                    setError(null);
                    setInfo(null);
                  }}
                >
                  Use another email
                </button>
              </div>
            </form>
          )}
        </section>

        <div className="merlin-auth-foot">
          <button
            type="button"
            className="merlin-text-link"
            onClick={onBackToWaitlist}
          >
            Back to waitlist
          </button>
        </div>
      </div>
    </div>
  );
}

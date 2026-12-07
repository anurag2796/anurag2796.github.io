import { useEffect, useState, type FormEvent } from "react";
import {
  ackWelcome,
  fetchWelcomeText,
  formatMerlinError,
  signOut,
} from "../api";
import { MarkdownContent } from "./MarkdownContent";
import type { MerlinMember } from "../types";

interface WelcomeViewProps {
  member: MerlinMember;
  onCompleted: (welcomedAt: string) => void;
}

const CONTRIBUTION_WAYS: Array<{ kind: string; description: string }> = [
  { kind: "code", description: "Writing, reviewing, or shipping software." },
  {
    kind: "design",
    description: "User experience, visuals, or interface work.",
  },
  {
    kind: "research",
    description: "Exploring ideas, users, or technical options.",
  },
  { kind: "product", description: "Shaping features, scope, and priorities." },
  {
    kind: "docs",
    description: "Writing guides, plans, or notes for the team.",
  },
  {
    kind: "testing",
    description: "Finding bugs, writing checks, or testing releases.",
  },
  {
    kind: "ops",
    description: "Running tools, accounts, builds, or daily operations.",
  },
  {
    kind: "outreach",
    description: "Reaching out to potential sponsors, partners, or supporters.",
  },
  {
    kind: "sponsorship",
    description: "Securing funding, grants, or material support.",
  },
  {
    kind: "community",
    description: "Connecting people, onboarding, or hosting events.",
  },
  {
    kind: "morale / other",
    description: "Helping teammates, lifting morale, or any other useful work.",
  },
];

export function WelcomeView({ member, onCompleted }: WelcomeViewProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [welcomeText, setWelcomeText] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchWelcomeText()
      .then((text) => {
        if (active) setWelcomeText(text);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!acknowledged || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const welcomedAt = await ackWelcome();
      onCompleted(welcomedAt);
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-onboard-wrap">
        <header className="merlin-topbar">
          <div>
            <p className="kicker">MERLIN · WELCOME</p>
            <h1 className="merlin-h1">Welcome, Friend of Merlin</h1>
            <p className="merlin-muted">Signed in as {member.email}</p>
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
        </header>

        {welcomeText ? (
          <section className="merlin-card" aria-label="Welcome">
            <MarkdownContent content={welcomeText} />
          </section>
        ) : (
          <>
            <section
              className="merlin-card"
              aria-labelledby="welcome-ways-heading"
            >
              <p className="merlin-lead">
                Merlin exists to give everyone a friend who understands them,
                learns the good in them and guides them. Everything you do here
                counts. These are the ways you can contribute:
              </p>

              <h2 id="welcome-ways-heading" className="merlin-h2">
                Ways to contribute
              </h2>
              <ul className="merlin-welcome-list">
                {CONTRIBUTION_WAYS.map((item) => (
                  <li key={item.kind}>
                    <span className="status">{item.kind}</span>{" "}
                    <span className="merlin-p">{item.description}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="welcome-tasks-heading"
              className="merlin-stack-md"
            >
              <h2 id="welcome-tasks-heading" className="merlin-h2">
                Current tasks
              </h2>
              <div className="merlin-task-grid">
                <article className="merlin-card merlin-now-card">
                  <h3 className="merlin-h3">
                    Task 1 – Sponsorship outreach (30 days)
                  </h3>
                  <p className="merlin-p">
                    Reach people who could sponsor or support Merlin and log
                    every batch: whom, which channel, what came of it. Target:
                    2,000 people each (the First Friend: 10,000).
                  </p>
                </article>

                <article className="merlin-card merlin-now-card">
                  <h3 className="merlin-h3">Task 2 – The people record</h3>
                  <p className="merlin-p">
                    Write down people you know (up to 1,000; even one or two
                    helps): name, gender, profession, roughly when you first and
                    last met, two good and two bad qualities. Write it while
                    talking with an AI and upload the whole chat transcript.
                  </p>
                </article>
              </div>
            </section>
          </>
        )}

        <form
          onSubmit={handleSubmit}
          className="merlin-card merlin-form"
          noValidate
        >
          <label className="merlin-checkbox-row" htmlFor="welcome-ack">
            <input
              id="welcome-ack"
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              disabled={submitting}
            />
            <span>I&apos;ve read this and know how to contribute</span>
          </label>

          <div aria-live="polite">
            {error && (
              <p className="merlin-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="merlin-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!acknowledged || submitting}
            >
              {submitting ? "Entering…" : "Enter Merlin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

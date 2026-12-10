import { useEffect, useRef, useState } from "react";
import { ContactBand } from "@/components/ContactBand";
import { JoinMerlinButton } from "@/components/JoinMerlinButton";
import { Go, JumpLink } from "@/components/links";
import { usePageTitle } from "@/lib/nav";
import { ROUTES } from "@/site";

/* -------------------------------------------------------------------------- */
/* Approval demo                                                               */
/* -------------------------------------------------------------------------- */

const TIMES = [9, 10, 8] as const;
type Outcome = "asking" | "approved" | "declined";

/**
 * A scripted copy of Kalki's approval step. Nothing is stored or sent.
 * The stamp is the page's only animation and is skipped for reduced motion.
 */
function ApprovalDemo() {
  const [timeIndex, setTimeIndex] = useState(0);
  const [outcome, setOutcome] = useState<Outcome>("asking");
  const resultRef = useRef<HTMLButtonElement>(null);
  const approveRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const hour = TIMES[timeIndex];

  // Keep keyboard focus on the card when the buttons it was on disappear.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (outcome === "asking") approveRef.current?.focus();
    else resultRef.current?.focus();
  }, [outcome]);

  return (
    <div className={`af-desk${outcome === "approved" ? " is-approved" : ""}`}>
      <div className="af-card" role="group" aria-labelledby="af-ask">
        <div className="af-card-top">
          <div className="af-who">
            <span className="af-avatar" aria-hidden="true">
              K
            </span>
            <span>
              Kalki
              <small>on your laptop, offline</small>
            </span>
          </div>
          <span className="af-demo-tag">Demo</span>
        </div>

        <p id="af-ask" className="af-ask">
          Should I set a reminder for Maa's checkup, Friday at <span className="af-nowrap">{hour} am</span>?
        </p>
        <p className="af-deva" lang="hi">
          शुक्रवार सुबह {hour} बजे, माँ का चेकअप। याद दिला दूँ?
        </p>

        <div className="af-why">
          <b>Why I'm asking:</b> you wrote "Maa ka checkup Friday subah" in your notes on Tuesday.
        </div>

        {outcome === "asking" ? (
          <div className="af-acts">
            <button ref={approveRef} type="button" className="af-approve" onClick={() => setOutcome("approved")}>
              Approve
            </button>
            <button type="button" onClick={() => setTimeIndex((i) => (i + 1) % TIMES.length)}>
              Change time
            </button>
            <button type="button" onClick={() => setOutcome("declined")}>
              Not now
            </button>
          </div>
        ) : null}

        <div className="af-result" role="status">
          {outcome === "approved" ? (
            <p className="af-result-ok">
              Reminder set for Friday, <span className="af-nowrap">{hour} am</span>. Nothing left your laptop.
            </p>
          ) : null}
          {outcome === "declined" ? <p>No reminder set. Nothing was saved.</p> : null}
        </div>
        {outcome !== "asking" ? (
          <button ref={resultRef} type="button" className="af-reset" onClick={() => setOutcome("asking")}>
            Run the demo again
          </button>
        ) : null}
      </div>

      <div className="af-stamp" aria-hidden="true">
        Approved by you
      </div>
      <p className="af-hint">This is a demo of Kalki's approval step. Nothing here is saved or sent.</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Content                                                                     */
/* -------------------------------------------------------------------------- */

const PROMISES = [
  {
    title: "Stays on your computer",
    body: "Kalki runs on your own machine, not on someone else's server.",
  },
  {
    title: "Asks before it acts",
    body: "It drafts the reminder or the message, then waits for your yes.",
  },
  {
    title: "Keeps a record you can check",
    body: "Every action goes into a log you can read, and the log shows if anything was changed.",
  },
];

const WORKS_TODAY = [
  "A day planner with reminders, your calendar, travel advice and chat with a local model",
  "15 actions sorted into 5 risk levels, each one written to a tamper-evident log",
  "Voice in English, Hindi and Hinglish",
  "A Mac app, plus installers for Windows and Linux",
  "Kalki OS, a USB image that boots straight into Kalki, tested in a virtual machine",
  "1,123 automated tests passing",
];

const BEATS = [
  {
    when: "2019 to 2024",
    title: "Industry",
    body: "At TCS and EY I built backend systems for loan decisions and fraud screening. They taught me to log everything and keep a person in the loop.",
  },
  {
    when: "2024",
    title: "RIT",
    body: "I started my M.S. in Computer Science and built FedLearn, Research Circle and leafMD.",
  },
  {
    when: "2026",
    title: "Startups",
    body: "I co-founded ASND as CTO, built Momentum, and contributed to TaskSip.",
  },
  {
    when: "2026",
    title: "Groundwork",
    body: "I designed alterEgo around two ideas: approval before action, and an audit trail after it.",
  },
  {
    when: "December 2026",
    title: "Kalki",
    body: "Those lessons, put into one app for everyday people.",
  },
];

/* -------------------------------------------------------------------------- */
/* Page                                                                        */
/* -------------------------------------------------------------------------- */

function Receipt({ n }: { n: number }) {
  return (
    <sup className="af-r">
      <JumpLink to={`receipt-${n}`} aria-label={`Source note ${n}`}>
        {n}
      </JumpLink>
    </sup>
  );
}

export function HomePage() {
  usePageTitle();

  return (
    <div className="af">
      {/* Hero ------------------------------------------------------------- */}
      <section className="wrap af-hero" aria-labelledby="af-hero-h">
        <div className="af-hero-copy">
          <h1 id="af-hero-h">
            I build{" "}
            <span className="af-nowrap">
              <span className="af-k">Kalki</span>,
            </span>{" "}
            an AI friend that asks first.
          </h1>
          <p className="af-lede">
            I'm Anurag Manoj Pandey, a backend engineer. I spent five years at TCS and{" "}
            <span className="af-nowrap">
              EY<Receipt n={1} />,
            </span>{" "}
            and I'm finishing an M.S. in Computer Science at RIT, graduating December{" "}
            <span className="af-nowrap">
              2026<Receipt n={2} />.
            </span>
          </p>
          <div className="af-cta">
            <Go to={ROUTES.kalki} className="af-btn af-btn--ink">
              See how Kalki works
            </Go>
            <Go to={ROUTES.story} className="af-btn">
              Read my story
            </Go>
          </div>
        </div>

        <ApprovalDemo />

        <ol className="af-receipts" aria-label="Source notes">
          <li id="receipt-1">
            <b>1</b>
            <span>
              Backend systems for loan decisions and fraud screening, 2019 to 2024. Roles and dates are on the{" "}
              <Go to={ROUTES.experience}>Experience page</Go>.
            </span>
          </li>
          <li id="receipt-2">
            <b>2</b>
            <span>
              Master of Science in Computer Science, Rochester Institute of Technology. Projects from the degree
              are on the <Go to={ROUTES.work}>Work page</Go>.
            </span>
          </li>
        </ol>
      </section>

      {/* Kalki band ------------------------------------------------------- */}
      <div className="wrap">
        <section className="af-band" aria-labelledby="af-band-h">
          <h2 id="af-band-h">An AI friend that keeps three promises.</h2>
          <p className="af-band-intro">
            Most assistants send your life to a server and act on their own. Kalki is built the other way round.
          </p>

          <ol className="af-promises">
            {PROMISES.map((p, i) => (
              <li key={p.title}>
                <span className="af-promise-n" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>

          <div className="af-works">
            <h3>What works today</h3>
            <ul>
              {WORKS_TODAY.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="af-cta af-cta--band">
            <Go to={ROUTES.kalki} className="af-btn af-btn--light">
              See how Kalki works
            </Go>
            <JoinMerlinButton label="Sponsor Kalki" />
          </div>
        </section>
      </div>

      {/* How I got here --------------------------------------------------- */}
      <section className="wrap af-story" aria-labelledby="af-story-h">
        <div className="af-section-head">
          <h2 id="af-story-h">How I got here</h2>
          <p>Five years in industry, then two and a half years of my own projects and startups.</p>
        </div>
        <ol className="af-beats">
          {BEATS.map((b) => (
            <li key={b.title} className={b.title === "Kalki" ? "is-now" : undefined}>
              <span className="af-beat-when">{b.when}</span>
              <h3>{b.title}</h3>
              <p>{b.body}</p>
            </li>
          ))}
        </ol>
        <p className="af-more">
          <Go to={ROUTES.story}>Read the whole story</Go>
        </p>
        <p className="af-proof">
          2,800+ commits across 18 projects in the last six months, active on 121 of 184 days. Counts include
          private repositories.
        </p>
      </section>

      {/* Startups --------------------------------------------------------- */}
      <section className="wrap af-startups" aria-labelledby="af-startups-h">
        <div className="af-section-head">
          <h2 id="af-startups-h">Startups</h2>
          <p>
            Companies I've started or help build. <Go to={ROUTES.startups}>More on each one</Go>
          </p>
        </div>

        <div className="af-startup-grid">
          <article className="af-asnd" aria-labelledby="af-asnd-h">
            <h3 id="af-asnd-h">ASND</h3>
            <p>
              An invite-only network of vetted creative collaborators for brands, creators and agencies, starting in
              Mumbai. I'm co-founder and CTO.
            </p>
            <a className="af-btn af-btn--ink" href="https://ascend-group.github.io/asndWaitlist/" rel="noopener">
              Join the waitlist
            </a>
          </article>

          <ul className="af-others">
            <li>
              <h3>Momentum</h3>
              <p>A record keeper for research labs. Paused in August after a test I set in advance failed; reopening it now.</p>
            </li>
            <li>
              <h3>TaskSip</h3>
              <p>
                An AI gateway and team workspace, with a desktop app for local coding sessions. I'm a contributor.{" "}
                <a href="https://tasksip.ai" rel="noopener">
                  tasksip.ai
                </a>
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* Values ----------------------------------------------------------- */}
      <section className="wrap af-values" aria-label="Values">
        <p>
          My parents taught me, from childhood, to help everyone, even at the cost of my own self. Kalki is built the
          same way: it works for you, and it asks before it acts.
        </p>
      </section>

      {/* Hiring ----------------------------------------------------------- */}
      <ContactBand body="Based in Sunnyvale, CA. Available full-time from January 2027, after I finish my M.S. at RIT. Email is the quickest way to reach me." />
    </div>
  );
}

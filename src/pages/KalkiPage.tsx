import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { ROUTES } from "@/site";
import "./kalki.css";

// Public Kalki explainer. Rendered outside the portfolio Layout on purpose:
// this page carries no personal name, contact address or install command.

const TITLE = "Kalki · An AI friend that asks first";

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scrolls to a section and moves focus there without touching the router's hash. */
function jump(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}

function Jump({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href={`#${ROUTES.kalki}`}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        jump(to);
      }}
    >
      {children}
    </a>
  );
}

/** Small numbered reference to a note at the bottom of the "What works today" section. */
function Ref({ n }: { n: number }) {
  return (
    <sup className="kp-ref">
      <Jump to={`kp-note-${n}`}>
        <span className="kp-sr">Note </span>
        {n}
      </Jump>
    </sup>
  );
}

function Header() {
  return (
    <header className="kp-head">
      <div className="kp-wrap kp-head-row">
        <Link className="kp-mark" to={ROUTES.kalki}>
          Kalki
        </Link>
        <nav aria-label="Kalki" className="kp-nav">
          <Jump to="kp-how">How it works</Jump>
          <Jump to="kp-download">Download</Jump>
          <Jump to="kp-sponsor">Sponsor</Jump>
          <Link to={ROUTES.kalkiDesk}>Members</Link>
        </nav>
        <Link className="kp-back" to={ROUTES.home}>
          Back to portfolio
        </Link>
      </div>
    </header>
  );
}

function ApprovalCard() {
  const [choice, setChoice] = useState<"open" | "approved" | "declined">("open");
  const approved = choice === "approved";
  return (
    <div className={`kp-card-wrap${approved ? " is-done" : ""}`}>
      <div className="kp-card" role="group" aria-labelledby="kp-card-ask">
        <p className="kp-who">
          <span className="kp-dot" aria-hidden="true">
            K
          </span>
          <span>
            Kalki
            <small>on your computer</small>
          </span>
        </p>
        <p className="kp-ask" id="kp-card-ask">
          Should I remind you about the doctor's visit, Friday at 9 am?
        </p>
        <p className="kp-ask-hi" lang="hi">
          शुक्रवार सुबह 9 बजे डॉक्टर के पास जाना है। याद दिला दूँ?
        </p>
        <p className="kp-why">
          <b>Why I'm asking:</b> you wrote "Friday subah doctor" in your notes.
        </p>
        {choice === "open" ? (
          <div className="kp-acts">
            <button type="button" className="kp-ok" onClick={() => setChoice("approved")}>
              Approve
            </button>
            <button type="button" onClick={() => setChoice("declined")}>
              Not now
            </button>
          </div>
        ) : null}
        <p className={`kp-after${choice === "declined" ? " kp-after-no" : ""}`} role="status">
          {approved ? "Reminder set. Your yes is now in the record." : ""}
          {choice === "declined" ? "Okay, nothing was done. Your no is in the record too." : ""}
        </p>
        {choice !== "open" ? (
          <button type="button" className="kp-reset" onClick={() => setChoice("open")}>
            Try again
          </button>
        ) : null}
      </div>
      <span className="kp-stamp" aria-hidden="true">
        Approved by you
      </span>
      <p className="kp-hint">A sample request. Press Approve to see what happens.</p>
    </div>
  );
}

type TabId = "voice" | "day" | "risk";
const TABS: { id: TabId; label: string }[] = [
  { id: "voice", label: "Voice" },
  { id: "day", label: "Your day" },
  { id: "risk", label: "Risk levels" },
];

const LEVELS = [
  { name: "look", what: "Reading and checking things", rule: "Runs at once", tone: "go" },
  { name: "change", what: "Changing something of yours", rule: "Needs your yes", tone: "ask" },
  { name: "team", what: "Anything that reaches your team", rule: "Waits in the tray", tone: "wait" },
  { name: "outside", what: "Anything that leaves your computer", rule: "Waits in the tray", tone: "wait" },
  { name: "admin", what: "Admin-level actions", rule: "Refused", tone: "no" },
] as const;

function DeskTabs() {
  const [active, setActive] = useState<TabId>("voice");
  const refs = useRef<Record<TabId, HTMLButtonElement | null>>({ voice: null, day: null, risk: null });

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const id = TABS[next].id;
    setActive(id);
    refs.current[id]?.focus();
  }

  return (
    <div className="kp-desk">
      <div className="kp-tabs" role="tablist" aria-label="What Kalki does">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`kp-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`kp-panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            className="kp-tab"
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        className="kp-panel"
        role="tabpanel"
        id="kp-panel-voice"
        aria-labelledby="kp-tab-voice"
        tabIndex={0}
        hidden={active !== "voice"}
      >
        <div className="kp-panel-grid">
          <div>
            <h3>Talk to it out loud</h3>
            <ul className="kp-list">
              <li>Speak in English, Hindi or Hinglish.</li>
              <li>Interrupt it mid-sentence. It stops talking and listens.</li>
              <li>Before it acts on anything you said, it asks you to confirm.</li>
            </ul>
          </div>
          <div className="kp-chat" aria-label="Sample conversation">
            <p className="kp-bubble kp-you">
              <span className="kp-sr">You: </span>
              <span lang="hi-Latn">Kal subah 8 baje walk yaad dilana.</span>
            </p>
            <p className="kp-bubble kp-bot">
              <span className="kp-sr">Kalki: </span>
              Remind you to walk tomorrow at 8 am? Say yes, or tap Approve.
            </p>
          </div>
        </div>
      </div>

      <div
        className="kp-panel"
        role="tabpanel"
        id="kp-panel-day"
        aria-labelledby="kp-tab-day"
        tabIndex={0}
        hidden={active !== "day"}
      >
        <h3>Help with your day</h3>
        <dl className="kp-day">
          <div>
            <dt>Reminders</dt>
            <dd>Set by you, kept on your computer.</dd>
          </div>
          <div>
            <dt>Calendar</dt>
            <dd>Keep your plans in one place and export them when you need to.</dd>
          </div>
          <div>
            <dt>Travel advice</dt>
            <dd>Compares your options and explains the trade-offs. It never books anything.</dd>
          </div>
          <div>
            <dt>Notes search</dt>
            <dd>Finds what you wrote and points to the note it came from, so you can check.</dd>
          </div>
        </dl>
      </div>

      <div
        className="kp-panel"
        role="tabpanel"
        id="kp-panel-risk"
        aria-labelledby="kp-tab-risk"
        tabIndex={0}
        hidden={active !== "risk"}
      >
        <h3>15 actions, 5 levels</h3>
        <p className="kp-panel-intro">
          Every action Kalki can take sits on one of five levels. The level decides how much it needs from you.
        </p>
        <ul className="kp-levels">
          {LEVELS.map((l) => (
            <li key={l.name} className={`kp-level kp-tone-${l.tone}`}>
              <span className="kp-level-name">{l.name}</span>
              <span className="kp-level-what">{l.what}</span>
              <span className="kp-level-rule">{l.rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const TODAY = [
  { what: "Mac app", detail: "Unsigned for now. Needs Python 3.", label: "Early" },
  { what: "Windows and Linux", detail: "One-line installers.", label: "Early" },
  {
    what: "Kalki OS",
    detail: "A Debian USB image that boots straight into Kalki.",
    label: "Tested in a virtual machine so far",
  },
  { what: "Local model", detail: "The AI model runs on your computer through Ollama.", label: "Works", ref: 2 },
  { what: "Automated tests", detail: "1,123 tests passing.", label: "Works" },
];

const CHANGELOG = [
  {
    date: "2026-12-09",
    label: "Dec 9, 2026",
    text: "The Approval Desk app, a Simple View with larger text, Hindi voice, and the Kalki OS image.",
  },
  {
    date: "2026-12-08",
    label: "Dec 8, 2026",
    text: "Kalki takes shape: the action catalogue, the approval tray and the audit log.",
  },
  { date: "2026-12-07", label: "Dec 7, 2026", text: "The members area opens." },
];

export function KalkiPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = TITLE;
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="kp">
      <a
        className="kp-skip"
        href={`#${ROUTES.kalki}`}
        onClick={(e) => {
          e.preventDefault();
          jump("kp-main");
        }}
      >
        Skip to content
      </a>
      <Header />

      <main id="kp-main" tabIndex={-1}>
        <section className="kp-wrap kp-hero" aria-labelledby="kp-h1">
          <div className="kp-hero-text">
            <h1 id="kp-h1">
              An AI friend that <span className="kp-hl">asks first.</span>
            </h1>
            <p className="kp-lede">
              Kalki runs on <strong>your own computer</strong>. It helps with your day: reminders, plans, notes and
              questions. It never acts for you without your OK.
            </p>
            <p className="kp-hindi" lang="hi">
              आपकी अनुमति के बिना कुछ नहीं।
            </p>
            <div className="kp-cta">
              <Link className="kp-btn kp-btn-primary" to={ROUTES.kalkiDesk}>
                Join as a member
              </Link>
              <Jump className="kp-btn" to="kp-how">
                See how it works
              </Jump>
            </div>
          </div>
          <ApprovalCard />
        </section>

        <section id="kp-how" className="kp-wrap kp-section" aria-labelledby="kp-how-h">
          <h2 id="kp-how-h">How it works</h2>
          <ol className="kp-steps">
            <li>
              <span className="kp-step-n" aria-hidden="true">
                1
              </span>
              <h3>You ask</h3>
              <p>Type or speak, in English, Hindi or Hinglish.</p>
            </li>
            <li>
              <span className="kp-step-n" aria-hidden="true">
                2
              </span>
              <h3>Kalki prepares it and shows why</h3>
              <p>You see what it wants to do and what it based that on, before anything happens.</p>
            </li>
            <li>
              <span className="kp-step-n" aria-hidden="true">
                3
              </span>
              <h3>You approve</h3>
              <p>
                Every decision goes into a record that can't be quietly changed later.
                <Ref n={1} />
              </p>
            </li>
          </ol>

          <DeskTabs />
        </section>

        <section id="kp-today" className="kp-wrap kp-section" aria-labelledby="kp-today-h">
          <h2 id="kp-today-h">What works today</h2>
          <p className="kp-intro">Honest labels. Kalki is early, and we'd rather tell you where it stands.</p>
          <ul className="kp-today">
            {TODAY.map((t) => (
              <li key={t.what}>
                <h3>{t.what}</h3>
                <p>
                  {t.detail}
                  {t.ref ? <Ref n={t.ref} /> : null}
                </p>
                <span className={`kp-pill${t.label === "Works" ? " kp-pill-ok" : ""}`}>{t.label}</span>
              </li>
            ))}
          </ul>
          <ol className="kp-notes" aria-label="Notes">
            <li id="kp-note-1">
              <b>1</b>
              <span>
                Each entry in the record carries a SHA-256 hash of the entry before it, so changing an old entry breaks
                the chain and shows.
              </span>
            </li>
            <li id="kp-note-2">
              <b>2</b>
              <span>Ollama runs the AI model on your own machine, not on a remote server.</span>
            </li>
          </ol>
        </section>

        <section id="kp-download" className="kp-wrap kp-section kp-download" aria-labelledby="kp-download-h">
          <div>
            <h2 id="kp-download-h">Download</h2>
            <p className="kp-intro">
              While Kalki is in early testing, installers for Mac, Windows, Linux and the Kalki OS USB image are shared
              directly with members.
            </p>
          </div>
          <div className="kp-cta">
            <Link className="kp-btn kp-btn-primary" to={ROUTES.kalkiDesk}>
              Join as a member
            </Link>
          </div>
        </section>

        <section id="kp-sponsor" className="kp-wrap" aria-labelledby="kp-sponsor-h">
          <div className="kp-band">
            <h2 id="kp-sponsor-h">We're looking for 1,000 early sponsors.</h2>
            <p>Help build a personal AI that stays on your computer and waits for your yes. Sponsors get:</p>
            <ul className="kp-gets">
              <li>Early builds, before anyone else.</li>
              <li>A say in what gets built next.</li>
            </ul>
            <div className="kp-cta">
              <Link className="kp-btn kp-btn-warm" to={ROUTES.kalkiDesk}>
                Become a sponsor
              </Link>
            </div>
          </div>
        </section>

        <section id="kp-changes" className="kp-wrap kp-section" aria-labelledby="kp-changes-h">
          <h2 id="kp-changes-h">Changelog</h2>
          <ol className="kp-log">
            {CHANGELOG.map((c) => (
              <li key={c.date}>
                <time dateTime={c.date}>{c.label}</time>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="kp-foot">
        <div className="kp-wrap kp-foot-row">
          <p>Early and changing fast. Built on your computer, for you.</p>
          <a href="https://www.kalkiaiofficial.com">Kalki's own site</a>
          <Link to={ROUTES.home}>Back to portfolio</Link>
        </div>
      </footer>
    </div>
  );
}

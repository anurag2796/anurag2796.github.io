import type { ReactNode } from "react";
import { Go, JumpLink } from "@/components/links";
import { usePageTitle } from "@/lib/nav";
import { FEDLEARN_REPO, ROUTES } from "@/site";
import "./story.css";

/* -------------------------------------------------------------------------- */
/* Sources ("receipts")                                                        */
/* -------------------------------------------------------------------------- */

type Source = { to?: string; href?: string; label: string };
type Note = { n: number; text: string; links?: Source[] };

/** A small numbered marker beside a claim. It jumps to the matching source note. */
function Ref({ n }: { n: number }) {
  return (
    <sup className="st-ref">
      <JumpLink to={`st-note-${n}`} aria-label={`Source ${n}`}>
        {n}
      </JumpLink>
    </sup>
  );
}

function Notes({ notes, chapter }: { notes: Note[]; chapter: string }) {
  if (notes.length === 0) return null;
  return (
    <aside className="st-notes" aria-label={`Sources for ${chapter}`}>
      <ol>
        {notes.map((note) => (
          <li key={note.n} id={`st-note-${note.n}`} className="st-note">
            <span className="st-note-n" aria-hidden="true">
              {note.n}
            </span>
            <div>
              <p>{note.text}</p>
              {note.links && (
                <p className="st-note-links">
                  {note.links.map((l) =>
                    l.to ? (
                      <Go key={l.label} to={l.to}>
                        {l.label}
                      </Go>
                    ) : (
                      <a key={l.label} href={l.href} rel="noopener">
                        {l.label}
                      </a>
                    ),
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/* Chapters                                                                    */
/* -------------------------------------------------------------------------- */

type Chapter = {
  id: string;
  when: string;
  title: string;
  body: ReactNode;
  lesson?: string;
  inKalki?: ReactNode;
  notes: Note[];
};

const CHAPTERS: Chapter[] = [
  {
    id: "industry",
    when: "2019 to 2024",
    title: "Five years in industry",
    body: (
      <>
        <p>
          I started as an intern at Infosys from January to June 2019, adapting a speech-to-text proof of concept.
        </p>
        <p>
          At TCS, from 2019 to 2022, I worked on USAA's consumer-lending services: Spring Boot, Kafka, retries and
          message replay, and my turn on call.
          <Ref n={1} />
        </p>
        <p>
          At EY, from 2022 to 2024, I worked on Morgan Stanley's fraud-screening services. Screening time went from
          5,000 ms to under 500 ms, and screening grew from 1 payment type to 5.
          <Ref n={2} /> I also validated portfolio data for BlackRock.
        </p>
      </>
    ),
    lesson: "Log everything, and keep a person in the loop for the decisions that matter.",
    inKalki: "Kalki keeps a tamper-evident record of what it does, and actions wait in an approval tray until you say yes.",
    notes: [
      {
        n: 1,
        text: "TCS, Jul 2019 to Apr 2022, Senior Systems Engineer (promoted from Systems Engineer). EY, Apr 2022 to Jul 2024, Senior Technology Consultant.",
        links: [{ to: ROUTES.experience, label: "Experience" }],
      },
      {
        n: 2,
        text: "How the screening time and payment types were measured, without internal client details.",
        links: [{ to: ROUTES.finserv, label: "Financial-services case study" }],
      },
    ],
  },
  {
    id: "rit",
    when: "Aug 2024 to 2025",
    title: "A quiet year at RIT",
    body: (
      <>
        <p>
          I started an M.S. in Computer Science at RIT in August 2024. To be honest, the first year was mostly
          coursework.
        </p>
        <p>
          A few pieces stayed with me: a scene-analysis course; a scheduler that splits work between CPU and GPU,
          compared against an oracle baseline
          <Ref n={3} />; and slideSpeak, which tries a cheap rule first and uses a local model only as a fallback.
          <Ref n={4} />
        </p>
      </>
    ),
    lesson: "Try the cheap rule first. Use the model second.",
    inKalki: "Kalki's planner is rule-based. Rules are cheap to run and easy to check.",
    notes: [
      {
        n: 3,
        text: "Hybrid ML Scheduler is a simulator. Energy and cost are modeled, not measured on hardware.",
        links: [{ to: ROUTES.hybridMlScheduler, label: "Project page" }],
      },
      { n: 4, text: "slideSpeak was a course project. It has no public page." },
    ],
  },
  {
    id: "field",
    when: "Early 2026",
    title: "The real world isn't the lab",
    body: (
      <>
        <p>
          leafMD looked at plant disease, and at the gap between clean lab photos and photos taken in real fields (the
          PlantDoc set).
          <Ref n={5} />
        </p>
        <p>
          Research Circle helps people find research at RIT. A local model answers, and each answer comes with
          citations. It began in February 2026 as TigerResearchBuddy; I'm the platform lead.
          <Ref n={6} />
        </p>
      </>
    ),
    lesson: "An answer should point to its sources. Test where the thing will be used, not only in the lab.",
    inKalki: "Kalki's notes search cites the files it used, and its voice features are checked with measured tests.",
    notes: [
      {
        n: 5,
        text: "Coursework, Feb to Apr 2026. No accuracy numbers are committed.",
        links: [{ to: ROUTES.leafmd, label: "Project page" }],
      },
      {
        n: 6,
        text: "Public repository, and the earlier case study with the live demo at Imagine RIT.",
        links: [
          { href: "https://github.com/ResearchCircle/researchCircle", label: "Research Circle on GitHub" },
          { to: ROUTES.trb, label: "TigerResearchBuddy case study" },
        ],
      },
    ],
  },
  {
    id: "privacy",
    when: "2026",
    title: "Privacy as a system",
    body: (
      <>
        <p>
          Since March 2026 I've been the lead developer of FedLearn-Platform in RIT's Learning Optimization Group. It
          trains models across many devices while the data stays on each device.
          <Ref n={7} />
        </p>
        <p>
          My capstone research runs client-level privacy audits, each with a control to compare against.
          <Ref n={8} />
        </p>
      </>
    ),
    lesson: "Privacy should be something you can show, not just claim.",
    inKalki: "Kalki keeps your data on your computer.",
    notes: [
      {
        n: 7,
        text: "Public repository. 800 of its 856 public commits are mine.",
        links: [{ href: FEDLEARN_REPO, label: "FedLearn-Platform on GitHub" }],
      },
      {
        n: 8,
        text: "The capstone paper is a manuscript in preparation, not yet submitted.",
        links: [{ to: ROUTES.fedlearn, label: "FedLearn case study" }],
      },
    ],
  },
  {
    id: "startups",
    when: "Mid 2026",
    title: "Two startups and a tutor",
    body: (
      <>
        <p>
          I co-founded ASND and am its CTO. It is an invite-only network of vetted creative collaborators for brands,
          creators and agencies, starting in Mumbai. Eleven customer interviews taught us that trust and careful
          curation are what protect the business. AI is not.
          <Ref n={9} />
        </p>
        <p>
          Momentum was a record keeper for research labs. Before I looked at any results, I wrote down the bar it had to
          clear: 50%. It came in at 13%, so I stopped in August. I'm reopening it now.
          <Ref n={10} />
        </p>
        <p>I also built an offline tutor for Hindi, Hinglish and Russian that runs on the device.</p>
      </>
    ),
    lesson:
      "AI should help people, not replace them. And write down the test that would end an idea before you look at the data.",
    inKalki: "Kalki asks before it acts, and it speaks Hindi and Hinglish as well as English.",
    notes: [
      {
        n: 9,
        text: "ASND is on a waitlist. What is built so far is listed on the Startups page.",
        links: [{ to: ROUTES.startups, label: "Startups" }],
      },
      {
        n: 10,
        text: "A short post-mortem: the bar, the result and what was built.",
        links: [{ to: ROUTES.startups, label: "Momentum on the Startups page" }],
      },
    ],
  },
  {
    id: "agents",
    when: "Oct to Nov 2026",
    title: "Agents that ask",
    body: (
      <>
        <p>
          hop shares context between coding agents. Nexus, a hackathon entry, matches researchers only after both sides
          agree, and anchors each idea with a hash to show who had it first.
          <Ref n={11} />
        </p>
        <p>
          I also contributed to TaskSip, a lab's team AI workspace with approvals for agent actions. My part included
          the desktop app and opt-in settings changes that show a preview first and can be undone.
          <Ref n={12} />
        </p>
      </>
    ),
    lesson: "People trust an agent more when it asks. A hash makes a record hard to change quietly.",
    inKalki: "Kalki's log is hash-chained, so a changed entry shows.",
    notes: [
      {
        n: 11,
        text: "Built in 10 days for the Meta Global AI Developer Hackathon. It did not place.",
        links: [
          { href: "https://github.com/nexus-research-ai/nexus", label: "Nexus on GitHub" },
          { to: ROUTES.nexus, label: "Project page" },
        ],
      },
      {
        n: 12,
        text: "TaskSip belongs to a PhD lab at RIT; I'm a contributor. The repository is private.",
        links: [
          { href: "https://tasksip.ai", label: "tasksip.ai" },
          { to: ROUTES.tasksip, label: "My part" },
        ],
      },
    ],
  },
];

const WORKS_TODAY = [
  "1,123 tests passing",
  "15 actions, sorted into 5 risk levels",
  "Voice in English, Hindi and Hinglish",
  "A Mac app",
  "Kalki OS, tested in a virtual machine",
];

export function StoryPage() {
  usePageTitle("Story");

  return (
    <div className="st">
      <header className="wrap st-intro enter">
        <h1 id="st-h">How I got to Kalki</h1>
        <p className="st-lede">
          Five years of backend work for banks. A quiet year of coursework. Then a busy 2026 of research, two startups
          and many small projects. Each step taught me one thing, and each of those things is now part of Kalki.
        </p>
        <p className="st-hint">Small numbers beside a claim point to its source.</p>
      </header>

      <ol className="wrap st-line" aria-labelledby="st-h">
        {CHAPTERS.map((c, i) => (
          <li key={c.id} className="st-ch">
            <span className="st-num" aria-hidden="true">
              {i + 1}
            </span>
            <div className="st-body">
              <p className="st-when">{c.when}</p>
              <h2 id={`st-${c.id}`}>{c.title}</h2>
              <div className="st-text">{c.body}</div>
              {c.lesson && (
                <div className="st-lesson">
                  <p>
                    <strong>What it taught me.</strong> {c.lesson}
                  </p>
                  {c.inKalki && (
                    <p>
                      <strong>In Kalki.</strong> {c.inKalki}
                    </p>
                  )}
                </div>
              )}
            </div>
            <Notes notes={c.notes} chapter={c.title} />
          </li>
        ))}

        <li className="st-ch st-ch--now">
          <span className="st-num" aria-hidden="true">
            {CHAPTERS.length + 1}
          </span>
          <div className="st-body">
            <p className="st-when">December 2026</p>
            <h2 id="st-kalki">Kalki</h2>
            <div className="st-text">
              <p>
                In July 2026 I wrote a design for a private, local-first agent called alterEgo. It became Merlin, and then
                Kalki: an AI friend that runs on your own computer and asks before it acts. Every lesson above is in it.
              </p>
            </div>
            <div className="st-today">
              <h3>What works today</h3>
              <ul>
                {WORKS_TODAY.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <Go className="st-cta" to={ROUTES.kalki}>
                See what Kalki does
              </Go>
            </div>
          </div>
        </li>
      </ol>

      <section className="wrap st-close" aria-label="Closing">
        <blockquote className="st-values">
          <p>
            My parents taught me, from childhood, to help everyone, even at the cost of my own self. Kalki is built the
            same way: it works for you, and it asks before it acts.
          </p>
        </blockquote>
        <p className="st-proof">
          3,488 commits across 34 projects since June 2024, almost all of them in 2026. Counts include private
          repositories.
        </p>
        <p className="st-next">
          <Go to={ROUTES.startups}>The startups in more detail</Go>
          <Go to={ROUTES.work}>All work</Go>
          <Go to={ROUTES.experience}>Experience</Go>
        </p>
      </section>
    </div>
  );
}

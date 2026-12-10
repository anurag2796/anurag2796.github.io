import { Go } from "@/components/links";
import { usePageTitle } from "@/lib/nav";
import { ROUTES } from "@/site";
import "./story.css";

const ASND_WAITLIST = "https://ascend-group.github.io/asndWaitlist/";

const ASND_BUILT = [
  "A backend checked by 591 tests",
  "A matching engine that explains each match it makes",
  "Vetting, so the network stays invite-only",
  "Visibility controls, so a brand can't see what its competitors are doing",
  "Briefs that open only after an NDA is accepted",
  "Messaging between members",
];

type Other = {
  name: string;
  role: string;
  text: string;
  links: { to?: string; href?: string; label: string }[];
};

const OTHERS: Other[] = [
  {
    name: "Kalki",
    role: "What I'm building now",
    text: "A private AI friend that runs on your own computer and asks before it acts. In early testing.",
    links: [{ to: ROUTES.kalki, label: "See what Kalki does" }],
  },
  {
    name: "TaskSip",
    role: "Contributor",
    text: "A team AI workspace from a PhD lab at RIT, with approvals for agent actions. It is the lab's product, not mine.",
    links: [
      { href: "https://tasksip.ai", label: "tasksip.ai" },
      { to: ROUTES.tasksip, label: "My part" },
    ],
  },
  {
    name: "Research Circle",
    role: "Platform lead",
    text: "Research discovery for RIT. A local model answers questions about who works on what, with citations. It began as TigerResearchBuddy.",
    links: [{ href: "https://github.com/ResearchCircle/researchCircle", label: "Repository on GitHub" }],
  },
  {
    name: "Nexus",
    role: "Hackathon entry",
    text: "Consent-first research matching, with a hash-anchored record of who had an idea first. Built in 10 days for the Meta Global AI Developer Hackathon; it did not place.",
    links: [
      { href: "https://github.com/nexus-research-ai/nexus", label: "Repository on GitHub" },
      { to: ROUTES.nexus, label: "Project page" },
    ],
  },
];

export function StartupsPage() {
  usePageTitle("Startups");

  return (
    <div className="st">
      <header className="wrap st-intro enter">
        <h1>Startups</h1>
        <p className="st-lede">
          ASND, Momentum and the products around them. For each one: what it is, what is actually built, and where it
          stands.
        </p>
      </header>

      <section className="wrap" aria-labelledby="su-asnd">
        <article className="su-feature">
          <div className="su-feature-head">
            <p className="su-meta">
              <span>Co-founder and CTO</span>
              <span>Waitlist open</span>
            </p>
            <h2 id="su-asnd">ASND</h2>
            <p className="su-what">
              An invite-only network of vetted creative collaborators for brands, creators and agencies, starting in
              Mumbai.
            </p>
          </div>
          <div className="su-feature-grid">
            <div>
              <h3>What is built</h3>
              <ul className="su-list">
                {ASND_BUILT.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>What we learned first</h3>
              <p>
                Eleven customer interviews taught us that trust and careful curation, not AI, are what protect the
                business. AI should assist people, not replace them.
              </p>
              <h3>Where it stands</h3>
              <p>On a waitlist.</p>
              <a className="su-btn" href={ASND_WAITLIST} rel="noopener">
                Join the waitlist
              </a>
            </div>
          </div>
        </article>
      </section>

      <section className="wrap su-post" aria-labelledby="su-momentum">
        <div className="su-post-head">
          <p className="su-meta">
            <span>Stopped in August 2026</span>
            <span>Reopening now</span>
          </p>
          <h2 id="su-momentum">Momentum</h2>
          <p className="su-what">A record keeper for research labs. A short post-mortem.</p>
        </div>
        <dl className="su-post-dl">
          <div>
            <dt>The bar</dt>
            <dd>Before looking at any results, I wrote down the number that would stop the idea: 50%.</dd>
          </div>
          <div>
            <dt>The result</dt>
            <dd>
              <span className="su-num">13%</span> So I stopped, as planned, in August 2026.
            </dd>
          </div>
          <div>
            <dt>What was built</dt>
            <dd>
              A written spec, and a database schema checked by 56 tests plus 49 tests written on purpose to try to break
              it. No product code yet.
            </dd>
          </div>
          <div>
            <dt>The lesson</dt>
            <dd>Set the test that would end an idea before you look at the data.</dd>
          </div>
        </dl>
      </section>

      <section className="wrap su-others" aria-labelledby="su-others-h">
        <h2 id="su-others-h">Also building, with others or on my own</h2>
        <ul>
          {OTHERS.map((o) => (
            <li key={o.name}>
              <div className="su-o-name">
                <h3>{o.name}</h3>
                <p>{o.role}</p>
              </div>
              <div className="su-o-body">
                <p>{o.text}</p>
                <p className="su-o-links">
                  {o.links.map((l) =>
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
              </div>
            </li>
          ))}
        </ul>
        <p className="su-foot">
          How these fit together is on the <Go to={ROUTES.story}>Story</Go> page.
        </p>
      </section>
    </div>
  );
}

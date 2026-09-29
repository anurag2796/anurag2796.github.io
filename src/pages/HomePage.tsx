import { Link } from 'react-router';
import { projects } from '../content/projects';
import { experiences } from '../content/experience';
import { Seo, PERSON_SCHEMA } from '../components/Seo';

/** The 6 homepage-featured projects in spec order */
const FEATURED_SLUGS = [
  'fedlearn-platform',
  'tiger-research-buddy',
  'executorch-maxpool-fix',
  'leafmd',
  'heatwaves-reproduction',
  'hybrid-ml-scheduler',
];

const featured = FEATURED_SLUGS.map((s) => projects.find((p) => p.slug === s)!);

export function HomePage() {
  return (
    <div className="px-6">
      <Seo
        title="Anurag Lnu — AI Systems Engineer & Federated Learning Researcher"
        description="AI systems engineer building measurable, privacy-aware systems from distributed backends to edge devices. Federated learning, local RAG, on-device training, computer vision."
        jsonLd={PERSON_SCHEMA}
      />
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl py-20 md:py-28">
        <p
          className="font-mono text-sm mb-5"
          style={{ color: 'var(--muted-custom)' }}
        >
          Rochester, NY · Open to AI/ML and research-engineering opportunities
        </p>

        <h1
          className="font-display text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl"
          style={{ color: 'var(--text)', lineHeight: 1.15 }}
        >
          AI Systems Engineer &amp;&nbsp;Federated Learning Researcher
        </h1>

        <p
          className="mt-6 text-lg leading-relaxed md:text-xl"
          style={{ color: 'var(--muted-custom)', maxWidth: 'var(--prose-width)' }}
        >
          I build privacy-aware AI systems that connect research algorithms to
          distributed infrastructure and edge devices. My work spans federated
          learning, local RAG, on-device training, computer vision and production
          backend systems.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            to="/work"
            className="rounded-md px-5 py-2.5 text-sm font-medium text-white transition-colors"
            style={{ background: 'var(--accent-teal)' }}
          >
            View selected work
          </Link>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-5 py-2.5 text-sm font-medium transition-colors"
            style={{
              border: '1px solid var(--border-custom)',
              color: 'var(--text)',
              background: 'var(--surface)',
            }}
          >
            Download résumé
          </a>
          <a
            href="mailto:anuragpandey2796@gmail.com"
            className="text-sm underline underline-offset-4 transition-colors"
            style={{ color: 'var(--muted-custom)' }}
          >
            Contact Anurag
          </a>
          <div className="ml-auto flex gap-3">
            <a
              href="https://github.com/anurag2796"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              style={{ color: 'var(--muted-custom)' }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/anurag2796/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              style={{ color: 'var(--muted-custom)' }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* ── PROOF STRIP ────────────────────────────────────────────────── */}
      <section
        className="mx-auto max-w-5xl border-y py-8"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <ul className="grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4" style={{ color: 'var(--text)' }}>
          {[
            { text: 'Primary architect of a seven-surface FL platform', link: '/work/fedlearn-platform' },
            { text: 'Benchmarked across Apple Silicon, NVIDIA/x86, Jetson ARM64 and Android', link: '/work/fedlearn-platform' },
            { text: 'Five years of industry software-engineering experience', link: '/experience' },
            { text: 'Built and owned transaction-processing services at EY; operated high-volume lending services at TCS', link: '/experience' },
          ].map((item) => (
            <li key={item.text} className="flex items-start">
              <span className="mr-2 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent-teal)' }}>✦</span>
              <Link to={item.link} className="hover:underline underline-offset-2">
                {item.text}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── SPLIT SECTION: EXPERIENCE & SELECTED WORK ──────────────────── */}
      <section className="mx-auto max-w-5xl py-20">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          
          {/* LEFT: Experience Timeline */}
          <div className="lg:col-span-5">
            <div className="sticky top-12">
              <h2
                className="font-display text-2xl font-semibold mb-10"
                style={{ color: 'var(--text)' }}
              >
                Experience
              </h2>

              <div className="space-y-10">
                {/* RIT Research */}
                <div className="relative border-l-2 pl-6" style={{ borderColor: 'var(--border-custom)' }}>
                  <div
                    className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full"
                    style={{ background: 'var(--accent-teal)' }}
                  />
                  <h3 className="font-medium text-base" style={{ color: 'var(--text)' }}>
                    RIT — Research Assistant
                  </h3>
                  <p className="font-mono text-xs mt-1 mb-3" style={{ color: 'var(--muted-custom)' }}>
                    Aug 2024 – Present
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-custom)' }}>
                    Primary architect of the FedLearn Platform. Designing and implementing custom FL algorithms, privacy mechanisms, and reproducible benchmark infrastructure.
                  </p>
                </div>

                {experiences.map((exp) => (
                  <div
                    key={`${exp.company}-${exp.role}`}
                    className="relative border-l-2 pl-6"
                    style={{ borderColor: 'var(--border-custom)' }}
                  >
                    <div
                      className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full"
                      style={{ background: 'var(--border-custom)' }}
                    />
                    <h3 className="font-medium text-base" style={{ color: 'var(--text)' }}>
                      {exp.company} — {exp.role}
                    </h3>
                    <p className="font-mono text-xs mt-1 mb-3" style={{ color: 'var(--muted-custom)' }}>
                      {exp.period}
                    </p>
                    
                    {/* Render top-level bullets if any */}
                    {exp.bullets && exp.bullets.length > 0 && (
                      <ul className="list-disc pl-4 text-sm space-y-1.5 mb-4" style={{ color: 'var(--muted-custom)' }}>
                        {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                      </ul>
                    )}

                    {/* Render nested clients for homepage (concise) */}
                    {exp.clients && exp.clients.length > 0 && (
                      <div className="space-y-4">
                        {exp.clients.map((client) => (
                          <div key={client.name}>
                            <h4 className="font-medium text-sm mb-1" style={{ color: 'var(--text)' }}>
                              {client.name} <span style={{ color: 'var(--muted-custom)' }}>— {client.project}</span>
                            </h4>
                            <ul className="list-disc pl-4 text-sm space-y-1.5" style={{ color: 'var(--muted-custom)' }}>
                              {client.bullets.map((b, i) => <li key={i}>{b}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* View full experience link */}
              <div className="mt-8 border-l-2 pl-6" style={{ borderColor: 'transparent' }}>
                 <Link to="/experience" className="text-sm font-medium underline underline-offset-4" style={{ color: 'var(--accent-teal)' }}>
                   Read detailed experience →
                 </Link>
              </div>
            </div>
          </div>

          {/* RIGHT: Selected Work & Research */}
          <div className="lg:col-span-7">
            <h2
              className="font-display text-2xl font-semibold mb-10"
              style={{ color: 'var(--text)' }}
            >
              Selected Work
            </h2>

            <div className="grid gap-6">
              {featured.map((project, i) => (
                <Link
                  key={project.slug}
                  to={`/work/${project.slug}`}
                  className={`project-card-link ${i === 0 ? 'sm:p-8' : ''}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <h3
                      className={`font-display font-semibold ${i === 0 ? 'text-xl' : 'text-base'}`}
                      style={{ color: 'var(--text)' }}
                    >
                      {project.title}
                    </h3>
                    <span className="scope-badge">{project.scope[0]}</span>
                  </div>

                  <p className="text-sm mb-3" style={{ color: 'var(--muted-custom)' }}>
                    {project.oneLine}
                  </p>

                  <p className="text-sm mb-4" style={{ color: 'var(--muted-custom)' }}>
                    <strong style={{ color: 'var(--text)' }}>Role:</strong> {project.role}
                  </p>

                  {/* One evidence item */}
                  {project.evidence[0] && (
                    <div
                      className="mb-4 rounded px-3 py-2 text-sm"
                      style={{ background: 'var(--surface)', border: '1px solid var(--border-custom)' }}
                    >
                      <span className="font-medium" style={{ color: 'var(--text)' }}>
                        {project.evidence[0].label}:{' '}
                      </span>
                      <span style={{ color: 'var(--accent-teal)' }}>{project.evidence[0].value}</span>
                      {project.evidence[0].caveat && (
                        <span className="ml-1 italic" style={{ color: 'var(--muted-custom)' }}>
                          ({project.evidence[0].caveat})
                        </span>
                      )}
                    </div>
                  )}

                  {/* Tech tags (max 5) */}
                  <div className="mt-auto flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 5).map((tech) => (
                      <span key={tech} className="tech-tag">{tech}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>

            {/* RESEARCH FOCUS (Placed below Selected Work in the right column) */}
            <div className="mt-20">
              <h2
                className="font-display text-2xl font-semibold mb-8"
                style={{ color: 'var(--text)' }}
              >
                Research Focus
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  'Federated optimization and system correctness',
                  'Privacy, robust aggregation and threat modeling',
                  'On-device and heterogeneous training',
                  'Reproducible empirical methodology and negative results',
                ].map((theme) => (
                  <div
                    key={theme}
                    className="rounded-md p-5"
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border-custom)',
                    }}
                  >
                    <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                      {theme}
                    </p>
                  </div>
                ))}
              </div>

              <p
                className="mt-6 border-l-2 pl-4 py-1 text-sm italic"
                style={{
                  borderColor: 'var(--accent-teal)',
                  color: 'var(--muted-custom)',
                }}
              >
                In all my work, corrections and negative results are retained and
                published rather than hidden. I believe honest documentation of failures
                is essential for building trustworthy AI systems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT CTA ────────────────────────────────────────────────── */}
      <section
        className="mx-auto max-w-5xl border-t py-16 text-center"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <h2
          className="font-display text-2xl font-semibold mb-4"
          style={{ color: 'var(--text)' }}
        >
          Get in Touch
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--muted-custom)' }}>
          Open to AI/ML engineering, distributed systems, and research roles.
        </p>
        <a
          href="mailto:anuragpandey2796@gmail.com"
          className="inline-block rounded-md px-6 py-3 text-sm font-medium text-white transition-colors"
          style={{ background: 'var(--accent-teal)' }}
        >
          Contact Anurag
        </a>
      </section>
    </div>
  );
}

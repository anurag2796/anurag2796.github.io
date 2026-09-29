import { useParams, useNavigate, Link } from 'react-router';
import { useState, useEffect } from 'react';
import { projects } from '../content/projects';
import type { Evidence } from '../types/content';
import { Seo, projectSchema } from '../components/Seo';
import { ArchitectureExplorer } from '../components/ArchitectureExplorer';
import { ExperimentTimeline } from '../components/ExperimentTimeline';
import { ExecuTorchDebugger } from '../components/ExecuTorchDebugger';
import { HeatwavesReproduction } from '../components/HeatwavesReproduction';

/* ── Evidence Card with expandable drawer ─────────────────────────── */
function EvidenceCard({ evidence }: { evidence: Evidence }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="evidence-card"
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen(!open);
        }
      }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-mono text-xs" style={{ color: 'var(--muted-custom)' }}>
          {evidence.label}
        </span>
        <span className="font-display text-lg font-semibold" style={{ color: 'var(--accent-teal)' }}>
          {evidence.value}
        </span>
      </div>

      <div className={`evidence-detail ${open ? 'open' : ''}`}>
        <div className="mt-3 border-t pt-3 text-xs" style={{ borderColor: 'var(--border-custom)' }}>
          <p>
            <strong>Kind:</strong>{' '}
            <span className="font-mono">{evidence.kind}</span>
          </p>
          {evidence.caveat && (
            <p className="mt-1 italic" style={{ color: 'var(--muted-custom)' }}>
              ⚠ {evidence.caveat}
            </p>
          )}
          {evidence.sourceUrl && (
            <p className="mt-1">
              <a
                href={evidence.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
                style={{ color: 'var(--accent-teal)' }}
                onClick={(e) => e.stopPropagation()}
              >
                View source →
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Case Study Page ──────────────────────────────────────────────── */
export function CaseStudyPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const project = projects.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1
          className="font-display text-2xl font-bold mb-4"
          style={{ color: 'var(--text)' }}
        >
          Project not found
        </h1>
        <Link to="/work" className="underline" style={{ color: 'var(--accent-teal)' }}>
          Return to work archive
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-6 py-12 md:py-20">
      <Seo
        title={project.title}
        description={project.oneLine}
        path={`/work/${project.slug}`}
        type="article"
        jsonLd={projectSchema({
          title: project.title,
          description: project.oneLine,
          repoUrl: project.repoUrl,
          technologies: project.technologies,
        })}
      />
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="mb-8 inline-flex items-center text-sm font-medium transition-colors"
        style={{ color: 'var(--muted-custom)' }}
      >
        <span className="mr-2">←</span> Back
      </button>

      {/* ── 1. Header ──────────────────────────────────────────────── */}
      <header className="mb-14">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="scope-badge">{project.scope[0]}</span>
          <span className="font-mono text-xs" style={{ color: 'var(--muted-custom)' }}>
            {project.dates}
          </span>
          <span
            className="font-mono text-xs px-2 py-0.5 rounded"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-custom)',
              color: 'var(--muted-custom)',
            }}
          >
            {project.status}
          </span>
        </div>

        <h1
          className="font-display text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl mb-5"
          style={{ color: 'var(--text)' }}
        >
          {project.title}
        </h1>

        {/* 1. One-line outcome */}
        <p
          className="text-lg leading-relaxed"
          style={{ color: 'var(--muted-custom)', maxWidth: 'var(--prose-width)' }}
        >
          {project.oneLine}
        </p>

        {/* Links */}
        <div className="mt-6 flex flex-wrap gap-3">
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-5 py-2.5 text-sm font-medium text-white transition-colors"
              style={{ background: 'var(--accent-teal)' }}
            >
              View Repository
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-5 py-2.5 text-sm font-medium transition-colors"
              style={{
                border: '1px solid var(--border-custom)',
                color: 'var(--text)',
              }}
            >
              View Demo
            </a>
          )}
        </div>
      </header>

      {/* ── 2. Role, collaborators, scope ──────────────────────────── */}
      <div
        className="grid gap-6 border-y py-8 mb-14 sm:grid-cols-3"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <div>
          <h3 className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--muted-custom)' }}>
            Role
          </h3>
          <p className="text-sm" style={{ color: 'var(--text)' }}>{project.role}</p>
        </div>
        <div>
          <h3 className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--muted-custom)' }}>
            Technologies
          </h3>
          <div className="flex flex-wrap gap-1">
            {project.technologies.map((t) => (
              <span key={t} className="tech-tag">{t}</span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--muted-custom)' }}>
            {project.collaborators?.length ? 'Collaborators' : 'Source'}
          </h3>
          {project.collaborators?.length ? (
            <ul className="text-sm" style={{ color: 'var(--text)' }}>
              {project.collaborators.map((c) => (
                <li key={c.name}>
                  {c.name}
                  {c.role && <span style={{ color: 'var(--muted-custom)' }}> — {c.role}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-mono text-sm" style={{ color: 'var(--text)' }}>
              Branch: {project.branch || 'main'}
            </p>
          )}
        </div>
      </div>

      {/* ── Content sections ───────────────────────────────────────── */}
      <div className="prose-editorial space-y-12">

        {/* 3. Problem & Constraints */}
        <section>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Problem &amp; Constraints
          </h2>
          <p style={{ color: 'var(--muted-custom)' }}>{project.problem}</p>
          {project.constraints.length > 0 && (
            <ul className="mt-3">
              {project.constraints.map((c, i) => (
                <li key={i} style={{ color: 'var(--muted-custom)' }}>{c}</li>
              ))}
            </ul>
          )}
        </section>

        {/* 4. Architecture */}
        <section>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Architecture
          </h2>
          <p style={{ color: 'var(--muted-custom)' }}>{project.architecture}</p>
        </section>

        {/* ── Project-specific interactive features ──────────────── */}
        {project.slug === 'fedlearn-platform' && (
          <>
            <section>
              <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text)' }}>
                Platform Architecture
              </h2>
              <ArchitectureExplorer />
            </section>
            <section>
              <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text)' }}>
                Research Timeline
              </h2>
              <ExperimentTimeline />
            </section>
          </>
        )}

        {project.slug === 'executorch-maxpool-fix' && (
          <section>
            <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text)' }}>
              Bug Analysis &amp; Fix
            </h2>
            <ExecuTorchDebugger />
          </section>
        )}

        {project.slug === 'heatwaves-reproduction' && (
          <section>
            <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text)' }}>
              Reproduction Verification
            </h2>
            <HeatwavesReproduction />
          </section>
        )}

        {/* 5. Personal Contributions */}
        <section>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Personal Contributions
          </h2>
          <ul>
            {project.contributions.map((c, i) => (
              <li key={i} style={{ color: 'var(--muted-custom)' }}>{c}</li>
            ))}
          </ul>
        </section>

        {/* 6. Decisions & Trade-offs */}
        {project.decisions.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
              Decisions &amp; Trade-offs
            </h2>
            {project.decisions.map((d, i) => (
              <div
                key={i}
                className="my-4 rounded-md p-5"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border-custom)',
                }}
              >
                <h4 className="font-medium mb-2" style={{ color: 'var(--text)' }}>
                  {d.decision}
                </h4>
                <p className="text-sm mb-1" style={{ color: 'var(--muted-custom)' }}>
                  <strong>Rationale:</strong> {d.rationale}
                </p>
                <p className="text-sm" style={{ color: 'var(--muted-custom)' }}>
                  <strong>Tradeoff:</strong> {d.tradeoff}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* 7. Evaluation */}
        <section>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Evaluation
          </h2>
          <p style={{ color: 'var(--muted-custom)' }}>{project.evaluation}</p>
        </section>

        {/* 8. Results with provenance (Evidence drawer) */}
        {project.evidence.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text)' }}>
              Results &amp; Evidence
            </h2>
            <p className="text-xs mb-4 italic" style={{ color: 'var(--muted-custom)' }}>
              Click a metric to see provenance and caveats.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {project.evidence.map((e, i) => (
                <EvidenceCard key={i} evidence={e} />
              ))}
            </div>
          </section>
        )}

        {/* 9. Limitations */}
        {project.limitations.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
              Limitations
            </h2>
            <ul>
              {project.limitations.map((l, i) => (
                <li key={i} style={{ color: 'var(--muted-custom)' }}>{l}</li>
              ))}
            </ul>
          </section>
        )}

        {/* 10. Next Steps */}
        {project.nextSteps.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
              Next Steps
            </h2>
            <ul>
              {project.nextSteps.map((s, i) => (
                <li key={i} style={{ color: 'var(--muted-custom)' }}>{s}</li>
              ))}
            </ul>
          </section>
        )}

        {/* 11. Links */}
        <section
          className="border-t pt-8"
          style={{ borderColor: 'var(--border-custom)' }}
        >
          <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text)' }}>
            Links
          </h2>
          <div className="flex flex-wrap gap-3 text-sm">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
                style={{ color: 'var(--accent-teal)' }}
              >
                Repository →
              </a>
            )}
            {project.reportUrl && (
              <a
                href={project.reportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
                style={{ color: 'var(--accent-teal)' }}
              >
                Report →
              </a>
            )}
            {project.branch && (
              <span className="font-mono" style={{ color: 'var(--muted-custom)' }}>
                Branch: {project.branch}
              </span>
            )}
          </div>
        </section>
      </div>
    </article>
  );
}
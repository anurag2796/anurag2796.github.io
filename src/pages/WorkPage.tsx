import { useState } from 'react';
import { Link } from 'react-router';
import { projects } from '../content/projects';
import { Seo } from '../components/Seo';

/** All unique scope values across projects */
const ALL_FILTERS = ['All', ...new Set(projects.flatMap((p) => p.scope))];

export function WorkPage() {
  const [active, setActive] = useState('All');

  const filtered =
    active === 'All'
      ? projects
      : projects.filter((p) => p.scope.includes(active));

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Seo
        title="Work"
        description="Portfolio of AI/ML, federated learning, and systems engineering projects by Anurag Pandey."
        path="/work"
      />
      <h1
        className="font-display text-3xl font-bold tracking-tight mb-4"
        style={{ color: 'var(--text)' }}
      >
        Work
      </h1>
      <p className="mb-10 text-sm" style={{ color: 'var(--muted-custom)' }}>
        All projects — filterable by category. Practice and empty repositories
        are excluded.
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Filter projects by category">
        {ALL_FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={active === f}
            onClick={() => setActive(f)}
            className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              background: active === f ? 'var(--accent-teal)' : 'var(--surface)',
              color: active === f ? '#fff' : 'var(--muted-custom)',
              border: `1px solid ${active === f ? 'var(--accent-teal)' : 'var(--border-custom)'}`,
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Project list */}
      <div className="grid gap-5">
        {filtered.map((project) => (
          <Link
            key={project.slug}
            to={`/work/${project.slug}`}
            className="project-card-link"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
              <h2
                className="font-display text-base font-semibold"
                style={{ color: 'var(--text)' }}
              >
                {project.title}
              </h2>
              <span className="scope-badge">{project.scope[0]}</span>
            </div>

            <p className="text-sm mb-3" style={{ color: 'var(--muted-custom)' }}>
              {project.oneLine}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.slice(0, 5).map((t) => (
                  <span key={t} className="tech-tag">{t}</span>
                ))}
              </div>
              <span className="font-mono text-xs" style={{ color: 'var(--muted-custom)' }}>
                {project.dates}
              </span>
            </div>
          </Link>
        ))}

        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm" style={{ color: 'var(--muted-custom)' }}>
            No projects match this filter.
          </p>
        )}
      </div>
    </div>
  );
}

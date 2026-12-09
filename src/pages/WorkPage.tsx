import { useState } from 'react';
import { Link } from 'react-router';
import { projects } from '../content/projects';
import { Seo } from '../components/Seo';

const FILTERS = {
  'All': [],
  'ML systems': ['fedlearn-platform', 'tiger-research-buddy', 'leafmd', 'hybrid-ml-scheduler', 'dart'],
  'Research & data': ['heatwaves-reproduction', 'crimecastnyc', 'faminesight', 'smart-betting-system'],
  'Open-source work': ['executorch-maxpool-fix'],
} satisfies Record<string, string[]>;
type Filter = keyof typeof FILTERS;

export function WorkPage() {
  const [active, setActive] = useState<Filter>('All');

  const filtered =
    active === 'All'
      ? projects
      : projects.filter((p) => (FILTERS[active] as string[]).includes(p.slug));

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Seo
        title="Projects"
        description="Portfolio of AI/ML, federated learning, and systems engineering projects by Anurag Lnu."
        path="/work"
      />
      <h1
        className="font-display text-3xl font-bold tracking-tight mb-4"
        style={{ color: 'var(--text)' }}
      >
        Projects
      </h1>
      <p className="mb-10 text-sm" style={{ color: 'var(--muted-custom)' }}>
        Systems, experiments, and contributions. Each project states what was built, what was measured, and what remains open.
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Filter projects by category">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button
            key={f}
            aria-pressed={active === f}
            onClick={() => setActive(f)}
            className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              background: active === f ? 'var(--accent-teal)' : 'var(--surface)',
              color: active === f ? 'var(--on-accent)' : 'var(--muted-custom)',
              border: `1px solid ${active === f ? 'var(--accent-teal)' : 'var(--border-custom)'}`,
            }}
          >
            {f === 'Open-source work' ? 'Open-source' : f}
          </button>
        ))}
      </div>




      {/* Project grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((project) => (
          <Link
            key={project.slug}
            to={`/work/${project.slug}`}
            className="project-grid-card p-5 flex flex-col rounded-lg"
            style={{
              minHeight: '220px',
              border: '1px solid var(--border-custom)',
              background: 'var(--bg)',
              textDecoration: 'none',
              color: 'inherit'
            }}
          >
            <div className="flex justify-between items-start gap-2">
              <h2
                className="font-display text-sm font-semibold"
                style={{ color: 'var(--text)' }}
              >
                {project.title}
              </h2>
              <span className="scope-badge">{project.scope[0]}</span>
            </div>

            <p className="card-description text-xs leading-relaxed flex-1 mt-2" style={{ color: 'var(--muted-custom)' }}>
              {project.oneLine}
            </p>

            <div className="flex items-center justify-between mt-auto pt-3">
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.slice(0, 4).map((t) => (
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
          <p className="py-8 text-center text-sm col-span-full" style={{ color: 'var(--muted-custom)' }}>
            No projects match this filter.
          </p>
        )}
      </div>
    </div>
  );
}

import { experiences } from '../content/experience';
import { Seo } from '../components/Seo';

export function ExperiencePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Seo
        title="Experience"
        description="Five years of industry software-engineering experience at EY, TCS, and Infosys, plus federated-learning research at RIT."
        path="/experience"
      />
      <h1
        className="font-display text-3xl font-bold tracking-tight mb-4"
        style={{ color: 'var(--text)' }}
      >
        Experience
      </h1>
      <p className="mb-12 text-sm" style={{ color: 'var(--muted-custom)' }}>
        Five years of industry software-engineering experience across financial
        services, fraud detection, and consumer lending.
      </p>

      <div className="space-y-12">
        {experiences.map((exp) => (
          <div
            key={`${exp.company}-${exp.role}`}
            className="relative border-l-2 pl-6"
            style={{ borderColor: 'var(--border-custom)' }}
          >
            {/* Timeline dot */}
            <div
              className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full"
              style={{ background: 'var(--text)' }}
            />

            <div className="flex flex-wrap items-baseline gap-3 mb-2">
              <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                {exp.company}
              </h2>
              <span className="text-sm" style={{ color: 'var(--muted-custom)' }}>
                {exp.role}
              </span>
            </div>

            <p className="font-mono text-xs mb-4" style={{ color: 'var(--muted-custom)' }}>
              {exp.period}
            </p>

            {/* Direct bullets if any */}
            {exp.bullets && exp.bullets.length > 0 && (
              <ul className="list-disc pl-4 text-sm space-y-2 mb-4" style={{ color: 'var(--muted-custom)' }}>
                {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}

            {/* Nested client engagements */}
            {exp.clients && exp.clients.length > 0 && (
              <div className="mt-6 space-y-6">
                {exp.clients.map((client) => (
                  <div key={client.name}>
                    <h3 className="font-medium text-sm mb-2" style={{ color: 'var(--text)' }}>
                      {client.name} <span style={{ color: 'var(--muted-custom)' }}>— {client.project}</span>
                    </h3>
                    <ul className="list-disc pl-4 text-sm space-y-2" style={{ color: 'var(--muted-custom)' }}>
                      {client.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Research position */}
      <div
        className="mt-16 border-t pt-12"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <h2
          className="font-display text-lg font-semibold mb-2"
          style={{ color: 'var(--text)' }}
        >
          Research
        </h2>

        <div
          className="relative border-l-2 pl-6 mt-6"
          style={{ borderColor: 'var(--border-custom)' }}
        >
          <div
            className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full"
            style={{ background: 'var(--accent-teal)' }}
          />
          <div className="flex flex-wrap items-baseline gap-3 mb-2">
            <h3 className="font-display font-semibold" style={{ color: 'var(--text)' }}>
              Rochester Institute of Technology
            </h3>
            <span className="text-sm" style={{ color: 'var(--muted-custom)' }}>
              Research Assistant — Prof. Haibo Yang
            </span>
          </div>
          <p className="font-mono text-xs mb-4" style={{ color: 'var(--muted-custom)' }}>
            Aug 2024 – Present
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-custom)', maxWidth: 'var(--prose-width)' }}>
            Primary architect of the FedLearn Platform — a seven-surface
            federated-learning research platform. Designing and implementing
            custom FL algorithms, privacy mechanisms, Byzantine-robust
            aggregation, cross-platform orchestration, and reproducible
            benchmark infrastructure across heterogeneous hardware.
          </p>
        </div>
      </div>
    </div>
  );
}

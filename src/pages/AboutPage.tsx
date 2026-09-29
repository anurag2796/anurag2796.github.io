import { Seo, PERSON_SCHEMA } from '../components/Seo';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Seo
        title="About"
        description="Anurag Lnu — AI systems engineer and federated-learning researcher. Education, background, and contact information."
        path="/about"
        jsonLd={PERSON_SCHEMA}
      />
      <h1
        className="font-display text-3xl font-bold tracking-tight mb-6"
        style={{ color: 'var(--text)' }}
      >
        About
      </h1>

      <div className="prose-editorial">
        <p style={{ color: 'var(--muted-custom)' }}>
          I'm <strong style={{ color: 'var(--text)' }}>Anurag Lnu</strong>,
          an AI systems engineer and federated-learning researcher based in
          Rochester, NY. I build privacy-aware AI systems that connect research
          algorithms to distributed infrastructure and edge devices.
        </p>

        <p className="mt-4" style={{ color: 'var(--muted-custom)' }}>
          My current research at RIT, under Prof.&nbsp;Haibo Yang, focuses on the
          FedLearn Platform — a seven-surface federated-learning system I
          designed and primarily implemented. It connects web, desktop, Docker
          and native mobile clients to a custom PyTorch/gRPC runtime with
          reproducible benchmarking across heterogeneous hardware.
        </p>

        <p className="mt-4" style={{ color: 'var(--muted-custom)' }}>
          Before graduate school, I spent five years in industry: three years at
          TCS building Spring Boot services for consumer-lending pipelines, and
          two years at EY working on real-time fraud-screening systems. I also
          validated a Java/Spark portfolio-management re-architecture at
          BlackRock.
        </p>
      </div>

      {/* Education */}
      <div
        className="mt-14 border-t pt-10"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <h2
          className="font-display text-xl font-semibold mb-6"
          style={{ color: 'var(--text)' }}
        >
          Education
        </h2>

        <div className="space-y-6">
          <div>
            <h3 className="font-medium" style={{ color: 'var(--text)' }}>
              Rochester Institute of Technology
            </h3>
            <p className="text-sm" style={{ color: 'var(--muted-custom)' }}>
              Master of Science in Computer Science · 2024 – 2026
            </p>
          </div>
          <div>
            <h3 className="font-medium" style={{ color: 'var(--text)' }}>
              Sikkim Manipal Institute of Technology
            </h3>
            <p className="text-sm" style={{ color: 'var(--muted-custom)' }}>
              Bachelor of Technology in Computer Science · 2015 – 2019
            </p>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div
        className="mt-14 border-t pt-10"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <h2
          className="font-display text-xl font-semibold mb-4"
          style={{ color: 'var(--text)' }}
        >
          Contact
        </h2>
        <ul className="space-y-2 text-sm">
          <li>
            <strong style={{ color: 'var(--text)' }}>Email:</strong>{' '}
            <a
              href="mailto:anuragpandey2796@gmail.com"
              className="underline underline-offset-2"
              style={{ color: 'var(--accent-teal)' }}
            >
              anuragpandey2796@gmail.com
            </a>
          </li>
          <li>
            <strong style={{ color: 'var(--text)' }}>University:</strong>{' '}
            <a
              href="mailto:al5150@rit.edu"
              className="underline underline-offset-2"
              style={{ color: 'var(--accent-teal)' }}
            >
              al5150@rit.edu
            </a>
          </li>
          <li>
            <strong style={{ color: 'var(--text)' }}>GitHub:</strong>{' '}
            <a
              href="https://github.com/anurag2796"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
              style={{ color: 'var(--accent-teal)' }}
            >
              github.com/anurag2796
            </a>
          </li>
          <li>
            <strong style={{ color: 'var(--text)' }}>LinkedIn:</strong>{' '}
            <a
              href="https://www.linkedin.com/in/anurag2796/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
              style={{ color: 'var(--accent-teal)' }}
            >
              linkedin.com/in/anurag2796
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}

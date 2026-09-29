import { Seo } from '../components/Seo';

export function WritingPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Seo
        title="Writing"
        description="Technical notes, case-study essays, and research write-ups by Anurag Pandey."
        path="/writing"
      />
      <h1
        className="font-display text-3xl font-bold tracking-tight"
        style={{ color: 'var(--text)' }}
      >
        Writing
      </h1>
      <p className="mt-4" style={{ color: 'var(--muted-custom)' }}>
        Technical notes and case-study essays — coming soon.
      </p>
    </div>
  );
}

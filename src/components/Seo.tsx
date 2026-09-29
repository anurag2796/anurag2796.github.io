import { Helmet } from 'react-helmet-async';

interface SeoProps {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown>;
}

const SITE_NAME = 'Anurag Pandey';
const BASE_URL = 'https://anurag2796.github.io';

export function Seo({ title, description, path = '/', type = 'website', jsonLd }: SeoProps) {
  const fullTitle = path === '/' ? title : `${title} — ${SITE_NAME}`;
  const canonical = `${BASE_URL}/#${path}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />

      {/* JSON-LD */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}

/** Person schema for home/about pages */
export const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Anurag Pandey',
  url: BASE_URL,
  jobTitle: 'AI Systems Engineer & Federated Learning Researcher',
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Rochester Institute of Technology' },
    { '@type': 'CollegeOrUniversity', name: 'Sikkim Manipal Institute of Technology' },
  ],
  sameAs: [
    'https://github.com/anurag2796',
    'https://www.linkedin.com/in/anurag2796/',
  ],
};

/** SoftwareSourceCode schema for project pages */
export function projectSchema(p: {
  title: string;
  description: string;
  repoUrl?: string;
  technologies: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: p.title,
    description: p.description,
    codeRepository: p.repoUrl,
    programmingLanguage: p.technologies,
    author: {
      '@type': 'Person',
      name: 'Anurag Pandey',
    },
  };
}

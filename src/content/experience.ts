import { Experience } from '../types/content';

export const experiences: Experience[] = [
  {
    company: 'EY',
    role: 'Senior Technology Consultant',
    period: '2022–2024',
    clients: [
      {
        name: 'Morgan Stanley',
        project: 'Fraud Hub',
        bullets: [
          'Worked across the real-time transaction-screening pipeline and owned three services: persistence, core enricher, and additional enricher.',
          'Supported platform expansion from one payment rail to five.',
          'Implemented Redis caching that reduced end-to-end SLA from 5,000 ms to under 500 ms.',
          'Automated triage, reducing manual review time by 75%.',
          'Handled production delivery, support, design work, code review, and mentoring using Scala/Java, Kafka, MQ, Redis, and Jenkins.'
        ]
      },
      {
        name: 'BlackRock',
        project: 'Portfolio Management',
        bullets: [
          'Validated a Java/Spark re-architecture against the legacy baseline across nested hierarchical portfolios.',
          'Identified correctness gaps, data-quality differences, and regressions before migration.'
        ]
      }
    ]
  },
  {
    company: 'TCS',
    role: 'Software Engineer',
    period: '2019–2022',
    clients: [
      {
        name: 'USAA',
        project: 'Consumer Lending Decision Pipeline',
        bullets: [
          'Built and operated Spring Boot services using Kafka, MongoDB/MySQL, Docker/OpenShift, Prometheus, and Grafana.',
          'Managed CI/CD via UrbanCode Deploy and performed on-call production support.',
          'Supported over one million daily transactions at 99.9% uptime and contributed RCA-driven fixes associated with a 35% MTTR reduction.'
        ]
      }
    ]
  },
  {
    company: 'Infosys',
    role: 'Intern',
    period: '2019',
    bullets: [
      'Adapted a speech-to-text proof of concept with phrase hints for domain-specific vocabulary and rare terms.'
    ]
  }
];

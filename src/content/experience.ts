import { Experience } from '../types/content';

export const experiences: Experience[] = [
  {
    company: 'EY',
    role: 'Senior Technology Consultant',
    period: '2022–2024',
    description: 'Worked across a real-time fraud-screening pipeline and owned three services—persistence, core enrichment and additional enrichment—while the platform expanded from one payment rail to five. Implemented Redis caching that reduced end-to-end SLA from 5,000 ms to under 500 ms, automated triage that reduced manual review time by 75%, and supported production delivery through Scala/Java, Kafka, MQ, Redis and Jenkins.'
  },
  {
    company: 'BlackRock',
    role: 'Engagement',
    period: '2022–2024',
    description: 'Validated a Java/Spark portfolio-management re-architecture against its legacy baseline across hierarchical portfolio structures, identifying correctness gaps and data-quality differences before migration.'
  },
  {
    company: 'TCS',
    role: 'Software Engineer',
    period: '2019–2022',
    description: 'Built and operated Spring Boot services for a USAA consumer-lending decision pipeline, using Kafka, MongoDB/MySQL, Docker/OpenShift, Prometheus, Grafana and UrbanCode Deploy. Supported more than one million daily transactions at 99.9% uptime and contributed RCA-driven fixes associated with a 35% MTTR reduction.'
  },
  {
    company: 'Infosys',
    role: 'Intern',
    period: '2019',
    description: 'Adapted a speech-to-text proof of concept with phrase hints for domain-specific vocabulary and rare terms.'
  }
];

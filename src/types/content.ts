export type Evidence = {
  label: string;
  value: string;
  kind: 'measured' | 'implemented' | 'observed' | 'scope' | 'reported';
  sourceUrl?: string;
  caveat?: string;
};

export type Project = {
  slug: string;
  title: string;
  oneLine: string;
  role: string;
  collaborators?: { name: string; role?: string; url?: string }[];
  status: 'active' | 'complete' | 'prototype' | 'reproduction';
  scope: string[];
  dates: string;
  technologies: string[];
  repoUrl?: string;
  branch?: string;
  demoUrl?: string;
  reportUrl?: string;
  heroAsset?: string;
  problem: string;
  constraints: string[];
  contributions: string[];
  architecture: string;
  decisions: { decision: string; rationale: string; tradeoff: string }[];
  evaluation: string;
  evidence: Evidence[];
  limitations: string[];
  lessons: string[];
  nextSteps: string[];
};

export interface Experience {
  company: string;
  role: string;
  period: string;
  location?: string;
  description?: string;
  bullets?: string[];
  clients?: {
    name: string;
    project: string;
    bullets: string[];
  }[];
}

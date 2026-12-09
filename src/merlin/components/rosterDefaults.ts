export interface RosterStandingDefault {
  name: string;
  role: string;
  titleLabel: string;
  contributionPct: number;
  pool49Pct: number;
  points: number;
  reached: number;
  reachTarget: number;
  status: string;
}

export const ROSTER_STANDING_DEFAULTS: RosterStandingDefault[] = [
  { name: "Anurag Pandey", role: "owner", titleLabel: "First Friend", contributionPct: 100, pool49Pct: 49, points: 1, reached: 1, reachTarget: 10000, status: "Active" },
  { name: "Aryan Irani", role: "archmage", titleLabel: "Archmage · Primary Outreach Lead", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Active (Archmage)" },
  { name: "Awadh Seth", role: "archmage", titleLabel: "Archmage · Visual Design (RIT)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Enrolled" },
  { name: "Prakhyat", role: "member", titleLabel: "AI Engineering (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
  { name: "Shlok Pati", role: "archmage", titleLabel: "Archmage · UX Design", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Enrolled" },
  { name: "Shruti", role: "archmage", titleLabel: "Archmage · Security Architecture", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Enrolled" },
  { name: "Shubh", role: "member", titleLabel: "Visual & 3D Design (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
  { name: "Shivani", role: "member", titleLabel: "Contributor (Enrolled)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Enrolled" },
  { name: "Kushagra Gupta", role: "member", titleLabel: "Pending Title (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
  { name: "Anna", role: "member", titleLabel: "Pending Title (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
];

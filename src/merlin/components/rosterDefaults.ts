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

export interface WorkstreamTrack {
  name: string;
  status: "Live" | "Done" | "Active" | "Blocked" | "Pending" | "Offline";
  pct: number;
  detail: string;
}

export const KALKI_WORKSTREAMS: WorkstreamTrack[] = [
  { name: "Public Multi-User Portal (#/kalki)", status: "Live", pct: 100, detail: "Username/Password + Biometric Passkey (WebAuthn), Executive BI, Standings (0% incl.)" },
  { name: "Team Standings & Profiles (Shruti Shivani, Anna Archmage, Ishan, Tanvi)", status: "Live", pct: 100, detail: "All 11 roster members visible even at 0.0%; First Friend competes in 49% pool" },
  { name: "Windows (ss) & Ubuntu (nv) 1-Line Installers", status: "Live", pct: 100, detail: "Tailscale installers (/download/install-kalki.ps1 & .sh) exclude all secrets" },
  { name: "Local Vault & Messages Backup (1,145 files + 14M DB)", status: "Active", pct: 85, detail: "Encrypted KalkiVault synced; browser Takeout/ChatGPT/LinkedIn exports await download" },
  { name: "Supabase Cloud Email OTP / Custom SMTP", status: "Blocked", pct: 35, detail: "Waitlist writes SQL only; Email OTP hits 429 until custom SMTP set in Supabase" },
  { name: "Domain Checkout & Mobile Apps (.ai / APK / DMG)", status: "Pending", pct: 45, detail: "macOS DMG built on host; domain purchase & Android APK pending next step" },
  { name: "External Research Hardware (Orin 100.81.235.83)", status: "Offline", pct: 0, detail: "Separated by IP boundary; Tailscale node offline (last seen 38d ago)" },
];

export const ROSTER_STANDING_DEFAULTS: RosterStandingDefault[] = [
  { name: "Anurag Pandey (Kalki)", role: "owner", titleLabel: "First Friend (51% Floor + Competing in 49%)", contributionPct: 100, pool49Pct: 49, points: 1, reached: 1, reachTarget: 10000, status: "Active" },
  { name: "Shruti Shivani", role: "archmage", titleLabel: "Archmage · Co-Admin (Equal Parity)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Active (Archmage)" },
  { name: "Anna", role: "archmage", titleLabel: "Archmage · Product & Alignment", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Active (Archmage)" },
  { name: "Aryan Irani", role: "archmage", titleLabel: "Archmage · Primary Outreach Lead", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Active (Archmage)" },
  { name: "Awadh Seth", role: "archmage", titleLabel: "Archmage · Visual Design (RIT)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Enrolled" },
  { name: "Shlok Pati", role: "archmage", titleLabel: "Archmage · UX Design", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Enrolled" },
  { name: "Ishan", role: "archmage", titleLabel: "Archmage · Backend, Cloud & GPU AI Infra", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding (Archmage)" },
  { name: "Prakhyat", role: "member", titleLabel: "AI Engineering (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
  { name: "Shubh", role: "member", titleLabel: "Visual & 3D Design (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
  { name: "Kushagra Gupta", role: "member", titleLabel: "Pending Title (Onboarding)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
  { name: "Tanvi", role: "member", titleLabel: "Onboarding (New Member)", contributionPct: 0, pool49Pct: 0, points: 0, reached: 0, reachTarget: 2000, status: "Onboarding" },
];

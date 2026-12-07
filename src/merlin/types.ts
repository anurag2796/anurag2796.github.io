export type MemberRole = "owner" | "member";

export const CONTRIBUTION_CATEGORIES = [
  "code",
  "design",
  "research",
  "product",
  "docs",
  "testing",
  "ops",
  "outreach",
  "sponsorship",
  "community",
  "morale",
  "other",
] as const;

export type ContributionCategory = (typeof CONTRIBUTION_CATEGORIES)[number];

export type ContributionStatus = "pending" | "approved" | "rejected";
export type ContributionSource = "member" | "system";

export const DOCUMENT_CATEGORIES = [
  "agreement",
  "plan",
  "design",
  "research",
  "meeting-notes",
  "media",
  "sponsorship",
  "other",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const UPDATE_KINDS = [
  "status",
  "decision",
  "milestone",
  "ask",
  "note",
] as const;

export type UpdateKind = (typeof UPDATE_KINDS)[number];

export interface MerlinMember {
  user_id: string;
  email: string;
  role: MemberRole;
  active: boolean;
  joined_at: string;
  onboarded_at: string | null;
  display_name: string | null;
  github: string | null;
  focus: string[];
  bio: string | null;
  terms_version: string | null;
  terms_accepted_at: string | null;
}

export interface MerlinMemberPrivate {
  user_id: string;
  updated_at: string;
  legal_name: string | null;
  phone: string | null;
  country: string | null;
  timezone: string | null;
  google_email: string | null;
  other_emails: string | null;
  linkedin: string | null;
  hours_per_week: number | null;
  commitment_months: number | null;
  wants_to_do: string | null;
  skills: string | null;
  employer_ip_conflict: string | null;
  visa_work_limits: string | null;
  competing_work: string | null;
  prior_ip: string | null;
  equity_expectation: string | null;
}

export interface MerlinContribution {
  id: number;
  member_id: string;
  created_at: string;
  occurred_on: string;
  category: ContributionCategory;
  title: string;
  details: string | null;
  hours: number | null;
  evidence_url: string | null;
  source: ContributionSource;
  status: ContributionStatus;
  suggested_points: number | null;
  points: number | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
}

export interface MerlinDocument {
  id: number;
  created_at: string;
  added_by: string;
  title: string;
  url: string;
  category: DocumentCategory;
  note: string | null;
}

export interface MerlinUpdate {
  id: number;
  created_at: string;
  author: string | null;
  kind: UpdateKind;
  title: string;
  body: string | null;
  pinned: boolean;
}

export interface MerlinKbRow {
  key: string;
  title: string;
  body: string;
  sort: number;
  updated_at: string;
}

export interface MerlinSetting {
  key: string;
  value: string;
  updated_at: string;
}

export interface MerlinEquityRow {
  user_id: string;
  display_name: string;
  role: MemberRole;
  approved_points: number;
  share_pct: number;
}

export interface MerlinInvite {
  email: string;
  role: MemberRole;
  invited_at: string;
  invited_by: string | null;
  note: string | null;
}

export interface MerlinWaitlistEntry {
  id: number;
  created_at: string;
  email: string;
  name: string | null;
  note: string | null;
}

export interface PublicOnboardingInput {
  display_name: string;
  github: string | null;
  focus: string[];
  bio: string | null;
}

export interface PrivateOnboardingInput {
  legal_name: string;
  google_email: string;
  other_emails: string | null;
  phone: string | null;
  country: string | null;
  timezone: string | null;
  linkedin: string | null;
  hours_per_week: number | null;
  commitment_months: number | null;
  wants_to_do: string;
  skills: string | null;
  employer_ip_conflict: string | null;
  visa_work_limits: string | null;
  competing_work: string | null;
  prior_ip: string | null;
  equity_expectation: string | null;
}

export interface DashboardData {
  members: MerlinMember[];
  ownPrivate: MerlinMemberPrivate | null;
  contributions: MerlinContribution[];
  documents: MerlinDocument[];
  updates: MerlinUpdate[];
  kb: MerlinKbRow[];
  settings: Record<string, string>;
  equity: MerlinEquityRow[];
  invites: MerlinInvite[];
  waitlist: MerlinWaitlistEntry[];
}

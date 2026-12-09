export type MemberRole = "owner" | "member";

/** Default role labels: only explicitly designated members carry the Archmage title. */
export const ROLE_LABELS: Record<MemberRole, string> = {
  owner: "First Friend",
  member: "Contributor",
};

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
  welcomed_at: string | null;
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
  github: string | null;
  links: string | null;
  interests: string | null;
  resume_path: string | null;
}

export interface JoinRequestInput {
  email: string;
  name: string;
  github: string | null;
  links: string | null;
  interests: string;
  note: string | null;
  resume: File | null;
}

export const LINK_KINDS = [
  "github",
  "drive",
  "chat",
  "design",
  "calendar",
  "meeting",
  "email",
  "other",
] as const;

export type LinkKind = (typeof LINK_KINDS)[number];

export interface MerlinLink {
  id: number;
  created_at: string;
  title: string;
  url: string;
  kind: LinkKind;
  note: string | null;
  sort: number;
}

export const TASK_STATUSES = ["todo", "doing", "blocked", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface MerlinTask {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  title: string;
  details: string | null;
  status: TaskStatus;
  assignee: string | null;
  due_on: string | null;
  sort: number;
}

/** Owner-only checklist: has this Archmage been added to GitHub, Drive and chat? */
export interface MerlinAccess {
  user_id: string;
  github_added: boolean;
  drive_shared: boolean;
  chat_added: boolean;
  updated_at: string;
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

export interface MerlinStandingRow {
  user_id: string;
  display_name: string;
  role: MemberRole;
  approved_points: number;
  pending_points: number;
  contribution_pct: number;
  share_pct: number;
  reached: number;
  reach_target: number;
  people_count: number;
}

export const OUTREACH_CHANNELS = [
  "linkedin",
  "email",
  "whatsapp",
  "phone",
  "in_person",
  "instagram",
  "x",
  "facebook",
  "reddit",
  "discord",
  "event",
  "other",
] as const;

export type OutreachChannel = (typeof OUTREACH_CHANNELS)[number];

export const OUTREACH_OUTCOMES = [
  "sent",
  "replied",
  "meeting",
  "interested",
  "declined",
  "sponsored",
  "other",
] as const;

export type OutreachOutcome = (typeof OUTREACH_OUTCOMES)[number];

export interface MerlinOutreach {
  id: number;
  member_id: string;
  created_at: string;
  occurred_on: string;
  channel: OutreachChannel;
  people_reached: number;
  audience: string;
  outcome: OutreachOutcome;
  sponsor_name: string | null;
  sponsor_amount: number | null;
  sponsor_currency: string | null;
  details: string | null;
  evidence_url: string | null;
}

export const PERSON_GENDERS = [
  "female",
  "male",
  "nonbinary",
  "other",
  "unspecified",
] as const;

export type PersonGender = (typeof PERSON_GENDERS)[number];

export interface MerlinPerson {
  id: number;
  member_id?: string;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
  name: string;
  gender: PersonGender;
  profession: string;
  first_met: string | null;
  last_met: string | null;
  good_1: string;
  good_2: string;
  bad_1: string;
  bad_2: string;
  note: string | null;
}

export interface PeopleListRow {
  name: string;
  occupation: string;
  first_met: string;
  last_met: string;
  good_1: string;
  good_2: string;
  bad_1: string;
  bad_2: string;
  something_else: string;
}

export interface PeopleListStatus {
  have: number;
  need: number;
}

export const TRANSCRIPT_KINDS = [
  "people_record",
  "discussion",
  "outreach",
  "other",
] as const;

export type TranscriptKind = (typeof TRANSCRIPT_KINDS)[number];

export interface MerlinTranscript {
  id: number;
  member_id?: string;
  user_id?: string;
  created_at: string;
  kind: TranscriptKind;
  title: string;
  path: string;
  note: string | null;
}

export type NotificationKind =
  | "first_friend_below_51"
  | "first_friend_recovered";

export interface MerlinNotification {
  id: number;
  created_at: string;
  kind: NotificationKind;
  pct: number;
  message: string;
  telegram_sent: boolean;
  email_sent: boolean;
  delivery_note: string | null;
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
  links: MerlinLink[];
  tasks: MerlinTask[];
  outreach: MerlinOutreach[];
  people: MerlinPerson[];
  transcripts: MerlinTranscript[];
  /** First Friend only (empty for others): every Archmage's private row, for contact details and access setup. */
  allPrivate: MerlinMemberPrivate[];
  /** First Friend only (empty for others). */
  access: MerlinAccess[];
  /** First Friend only (empty for others). */
  notifications: MerlinNotification[];
}

export interface MerlinSession {
  session_id: string;
  user_id: string;
  email: string | null;
  started_at: string;
  last_seen_at: string;
  views: number;
  user_agent: string | null;
}

export interface MerlinActivity {
  id: number;
  at: string;
  actor: string | null;
  actor_email: string | null;
  session_id: string | null;
  action: "insert" | "update" | "delete" | "sign_in";
  entity: string;
  entity_id: string | null;
  summary: Record<string, unknown>;
}

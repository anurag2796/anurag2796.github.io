import { supabase } from "./supabase";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";
import type {
  ContributionCategory,
  ContributionStatus,
  DashboardData,
  DocumentCategory,
  JoinRequestInput,
  LinkKind,
  MemberRole,
  MerlinAccess,
  MerlinActivity,
  MerlinSession,
  MerlinLink,
  MerlinTask,
  TaskStatus,
  MerlinContribution,
  MerlinDocument,
  MerlinEquityRow,
  MerlinInvite,
  MerlinKbRow,
  MerlinMember,
  MerlinMemberPrivate,
  MerlinNotification,
  MerlinOutreach,
  MerlinPerson,
  MerlinSetting,
  MerlinStandingRow,
  MerlinTranscript,
  MerlinUpdate,
  MerlinWaitlistEntry,
  OutreachChannel,
  OutreachOutcome,
  PersonGender,
  PrivateOnboardingInput,
  PublicOnboardingInput,
  TranscriptKind,
  UpdateKind,
} from "./types";

function requireClient() {
  if (!supabase) {
    throw new Error("Kalki backend is not configured yet.");
  }
  return supabase;
}

/**
 * Shown when Supabase will not send the sign-in email: the hourly email limit
 * is used up (over_email_send_rate_limit), or the project still uses Supabase's
 * built-in sender, which only mails the project's own team
 * (email_address_not_authorized). SignInView matches on this exact text to
 * offer the other sign-in options next to it.
 */
export const EMAIL_SEND_BLOCKED_MESSAGE =
  "Email sign-in codes can't be sent right now. Use Google or GitHub sign-in, or try again later.";

export function isEmailSendBlocked(err: unknown): boolean {
  return err instanceof Error && err.message === EMAIL_SEND_BLOCKED_MESSAGE;
}

export function formatMerlinError(err: unknown): string {
  if (!err) return "Something went wrong. Please try again.";
  const message =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message: unknown }).message)
        : String(err);
  const lower = message.toLowerCase();
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code: unknown }).code).toLowerCase()
      : "";

  if (
    code === "over_email_send_rate_limit" ||
    code === "email_address_not_authorized" ||
    lower.includes("email rate limit") ||
    lower.includes("error sending magic link email") ||
    lower.includes("error sending confirmation email") ||
    (lower.includes("email address") && lower.includes("not authorized"))
  ) {
    return EMAIL_SEND_BLOCKED_MESSAGE;
  }
  if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("429")) {
    return "Too many attempts right now. Please wait a minute and try again.";
  }
  if (
    code === "otp_expired" ||
    lower.includes("otp") ||
    lower.includes("expired") ||
    lower.includes("invalid login") ||
    lower.includes("token has expired") ||
    lower.includes("invalid") && lower.includes("code")
  ) {
    return "That code is invalid or expired. Check your email or request a new code.";
  }
  if (
    lower.includes("merlin_waitlist_email_check") ||
    lower.includes("merlin_invites_email_check") ||
    lower.includes("merlin_member_private_google_email_check") ||
    lower.includes("unable to validate email") ||
    lower.includes("invalid email")
  ) {
    return "Please enter a valid email address.";
  }
  if (lower.includes("merlin_invites_pkey") || lower.includes("duplicate key")) {
    return "That email is already on the invite list.";
  }
  if (lower.includes("merlin_contributions_hours_check")) {
    return "Hours must be between 0 and 200.";
  }
  if (
    lower.includes("merlin_contributions_title_check") ||
    lower.includes("merlin_documents_title_check") ||
    lower.includes("merlin_updates_title_check")
  ) {
    return "Title must be between 1 and 200 characters.";
  }
  if (lower.includes("merlin_members_display_name_check")) {
    return "Display name must be 80 characters or fewer.";
  }
  if (lower.includes("merlin_members_github_check")) {
    return "GitHub username may only contain letters, numbers, and hyphens (up to 39 characters).";
  }
  if (lower.includes("merlin_member_private_linkedin_check")) {
    return "LinkedIn URL must start with https://";
  }
  if (lower.includes("merlin_documents_url_check")) {
    return "Document URL must start with https://";
  }
  if (lower.includes("merlin_contributions_evidence_url_check")) {
    return "Evidence URL must start with https://";
  }
  if (lower.includes("merlin_kb_key_check")) {
    return "Section key may only contain lowercase letters, numbers, and hyphens (up to 40 characters).";
  }
  if (lower.includes("merlin_settings_key_check")) {
    return "Setting key may only contain lowercase letters, numbers, and underscores (up to 40 characters).";
  }
  return message;
}

const RESUME_BUCKET = "merlin-resumes";
export const RESUME_MAX_BYTES = 5 * 1024 * 1024;

/**
 * Public join form. Uploads the resume (PDF, max 5 MB) to a private bucket
 * under a random name, then records the request. Nothing about the project
 * is sent or shown here.
 */
export async function joinWaitlist(input: JoinRequestInput): Promise<void> {
  const client = requireClient();
  let resumePath: string | null = null;

  if (input.resume) {
    const looksPdf =
      input.resume.type === "application/pdf" ||
      (input.resume.type === "" && /\.pdf$/i.test(input.resume.name));
    if (!looksPdf) {
      throw new Error("Resume must be a PDF.");
    }
    if (input.resume.size > RESUME_MAX_BYTES) {
      throw new Error("Resume must be 5 MB or smaller.");
    }
    resumePath = `waitlist/${crypto.randomUUID()}.pdf`;
    const { error: uploadError } = await client.storage
      .from(RESUME_BUCKET)
      .upload(resumePath, input.resume, {
        contentType: "application/pdf",
        upsert: false,
      });
    if (uploadError) throw new Error(formatMerlinError(uploadError));
  }

  const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);
  const { error } = await client.rpc("merlin_join_waitlist", {
    p_email: input.email.trim(),
    p_name: clean(input.name),
    p_note: clean(input.note),
    p_github: clean(input.github)?.replace(/^@/, "") ?? null,
    p_links: clean(input.links),
    p_interests: clean(input.interests),
    p_resume_path: resumePath,
  });
  if (error) throw new Error(formatMerlinError(error));
}

/** Owner only: a short-lived link to open a waitlist resume. */
export async function getResumeUrl(path: string): Promise<string> {
  const client = requireClient();
  const { data, error } = await client.storage
    .from(RESUME_BUCKET)
    .createSignedUrl(path, 300);
  if (error || !data) throw new Error(formatMerlinError(error ?? "No link"));
  return data.signedUrl;
}

/** Record this sign-in session (id comes from the login token). Never throws. */
export async function touchSession(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.rpc("merlin_touch_session", {
      p_user_agent: navigator.userAgent.slice(0, 300),
    });
  } catch {
    // The log is best-effort; signing in must not fail because of it.
  }
}

export async function fetchSessions(limit = 100): Promise<MerlinSession[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("merlin_sessions")
    .select("*")
    .order("last_seen_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(formatMerlinError(error));
  return (data ?? []) as MerlinSession[];
}

export async function fetchActivity(limit = 300): Promise<MerlinActivity[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("merlin_activity")
    .select("*")
    .order("id", { ascending: false })
    .limit(limit);
  if (error) throw new Error(formatMerlinError(error));
  return (data ?? []) as MerlinActivity[];
}

export async function sendSignInOtp(email: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signInWithOtp({
    email: email.trim(),
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${window.location.origin}/`,
    },
  });
  if (error) throw new Error(formatMerlinError(error));
}

export type OAuthProvider = "google" | "github" | "facebook";

const OAUTH_PROVIDERS: OAuthProvider[] = ["google", "github", "facebook"];

/** Providers switched on in Supabase. Buttons for the others stay hidden. */
export async function fetchEnabledProviders(): Promise<OAuthProvider[]> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_KEY },
    });
    if (!res.ok) return [];
    const body = (await res.json()) as { external?: Record<string, boolean> };
    return OAUTH_PROVIDERS.filter((p) => body.external?.[p] === true);
  } catch {
    return [];
  }
}

export async function signInWithProvider(provider: OAuthProvider): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${window.location.origin}/` },
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function verifySignInOtp(email: string, token: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.verifyOtp({
    email: email.trim(),
    // People often paste the code with spaces ("123 456").
    token: token.replace(/\s+/g, ""),
    type: "email",
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function signOut(): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signOut();
  if (error) {
    const localRes = await client.auth.signOut({ scope: "local" });
    if (localRes.error) throw new Error(formatMerlinError(localRes.error));
  }
}

export async function claimMembership(): Promise<MemberRole | null> {
  const client = requireClient();
  const { data, error } = await client.rpc("merlin_claim_membership");
  if (error) throw new Error(formatMerlinError(error));
  if (data === "owner" || data === "member") return data;
  return null;
}

export async function fetchOnboardingContext(): Promise<{
  termsBody: string;
  termsVersion: string;
}> {
  const client = requireClient();
  const [kbRes, settingsRes] = await Promise.all([
    client.from("merlin_kb").select("body").eq("key", "terms").maybeSingle(),
    client
      .from("merlin_settings")
      .select("value")
      .eq("key", "terms_version")
      .maybeSingle(),
  ]);

  if (kbRes.error) throw new Error(formatMerlinError(kbRes.error));
  if (settingsRes.error) throw new Error(formatMerlinError(settingsRes.error));

  return {
    termsBody: kbRes.data?.body ?? "",
    termsVersion: settingsRes.data?.value ?? "1.0",
  };
}

export async function completeOnboarding(
  publicInput: PublicOnboardingInput,
  privateInput: PrivateOnboardingInput,
  termsVersion: string,
): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc("merlin_complete_onboarding", {
    p_public: publicInput,
    p_private: privateInput,
    p_terms_version: termsVersion,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function ackWelcome(): Promise<string> {
  const client = requireClient();
  const { data, error } = await client.rpc("merlin_ack_welcome");
  if (error) throw new Error(formatMerlinError(error));
  return typeof data === "string" && data ? data : new Date().toISOString();
}

export async function fetchStandings(): Promise<MerlinStandingRow[]> {
  const client = requireClient();
  const { data, error } = await client.rpc("merlin_standings");
  if (error) throw new Error(formatMerlinError(error));
  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    user_id: String(row.user_id ?? ""),
    display_name: String(row.display_name ?? ""),
    role: row.role === "owner" ? "owner" : "member",
    approved_points: Number(row.approved_points) || 0,
    pending_points: Number(row.pending_points) || 0,
    contribution_pct: Number(row.contribution_pct) || 0,
    share_pct: Number(row.share_pct) || 0,
    reached: Number(row.reached) || 0,
    reach_target: Number(row.reach_target) || 0,
    people_count: Number(row.people_count) || 0,
  }));
}

export async function fetchCurrentMember(userId: string): Promise<MerlinMember | null> {
  const client = requireClient();
  const { data, error } = await client
    .from("merlin_members")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(formatMerlinError(error));
  return data as MerlinMember | null;
}

export async function fetchDashboardData(
  userId: string,
  role: MemberRole,
): Promise<DashboardData> {
  const client = requireClient();

  const [
    membersRes,
    privateRes,
    contribRes,
    docsRes,
    updatesRes,
    kbRes,
    settingsRes,
    equityRes,
    invitesRes,
    waitlistRes,
    linksRes,
    tasksRes,
    outreachRes,
    peopleRes,
    transcriptsRes,
    allPrivateRes,
    accessRes,
    notificationsRes,
  ] = await Promise.all([
    client.from("merlin_members").select("*").order("joined_at", { ascending: true }),
    client
      .from("merlin_member_private")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    client
      .from("merlin_contributions")
      .select("*")
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false }),
    client.from("merlin_documents").select("*").order("created_at", { ascending: false }),
    client
      .from("merlin_updates")
      .select("*")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false }),
    client.from("merlin_kb").select("*").order("sort", { ascending: true }),
    client.from("merlin_settings").select("*"),
    client.rpc("merlin_equity"),
    role === "owner"
      ? client.from("merlin_invites").select("*").order("invited_at", { ascending: false })
      : Promise.resolve({ data: [] as MerlinInvite[], error: null }),
    role === "owner"
      ? client.from("merlin_waitlist").select("*").order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as MerlinWaitlistEntry[], error: null }),
    client.from("merlin_links").select("*").order("sort", { ascending: true }),
    client
      .from("merlin_tasks")
      .select("*")
      .order("sort", { ascending: true })
      .order("created_at", { ascending: true }),
    client
      .from("merlin_outreach")
      .select("*")
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false }),
    client.from("merlin_people").select("*").order("id", { ascending: false }),
    client.from("merlin_transcripts").select("*").order("id", { ascending: false }),
    role === "owner"
      ? client.from("merlin_member_private").select("*")
      : Promise.resolve({ data: [] as MerlinMemberPrivate[], error: null }),
    role === "owner"
      ? client.from("merlin_access").select("*")
      : Promise.resolve({ data: [] as MerlinAccess[], error: null }),
    role === "owner"
      ? client
          .from("merlin_notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
      : Promise.resolve({ data: [] as MerlinNotification[], error: null }),
  ]);

  const errors = [
    membersRes.error,
    privateRes.error,
    contribRes.error,
    docsRes.error,
    updatesRes.error,
    kbRes.error,
    settingsRes.error,
    equityRes.error,
    invitesRes.error,
    waitlistRes.error,
    linksRes.error,
    tasksRes.error,
    outreachRes.error,
    peopleRes.error,
    transcriptsRes.error,
    allPrivateRes.error,
    accessRes.error,
    notificationsRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    throw new Error(formatMerlinError(errors[0]));
  }

  const settingsMap: Record<string, string> = {};
  for (const row of (settingsRes.data ?? []) as MerlinSetting[]) {
    settingsMap[row.key] = row.value;
  }

  return {
    members: (membersRes.data ?? []) as MerlinMember[],
    ownPrivate: (privateRes.data ?? null) as MerlinMemberPrivate | null,
    contributions: (contribRes.data ?? []) as MerlinContribution[],
    documents: (docsRes.data ?? []) as MerlinDocument[],
    updates: (updatesRes.data ?? []) as MerlinUpdate[],
    kb: (kbRes.data ?? []) as MerlinKbRow[],
    settings: settingsMap,
    equity: (equityRes.data ?? []) as MerlinEquityRow[],
    invites: (invitesRes.data ?? []) as MerlinInvite[],
    waitlist: (waitlistRes.data ?? []) as MerlinWaitlistEntry[],
    links: (linksRes.data ?? []) as MerlinLink[],
    tasks: (tasksRes.data ?? []) as MerlinTask[],
    outreach: (outreachRes.data ?? []) as MerlinOutreach[],
    people: (peopleRes.data ?? []) as MerlinPerson[],
    transcripts: (transcriptsRes.data ?? []) as MerlinTranscript[],
    allPrivate: (allPrivateRes.data ?? []) as MerlinMemberPrivate[],
    access: (accessRes.data ?? []) as MerlinAccess[],
    notifications: (notificationsRes.data ?? []) as MerlinNotification[],
  };
}

export async function updateOwnPublicProfile(
  userId: string,
  input: {
    display_name: string | null;
    github: string | null;
    focus: string[];
    bio: string | null;
  },
): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from("merlin_members")
    .update({
      display_name: input.display_name,
      github: input.github,
      focus: input.focus,
      bio: input.bio,
    })
    .eq("user_id", userId);
  if (error) throw new Error(formatMerlinError(error));
}

export async function addContribution(input: {
  occurred_on: string;
  category: ContributionCategory;
  title: string;
  details: string | null;
  hours: number | null;
  evidence_url: string | null;
}): Promise<void> {
  const client = requireClient();
  // Column-level INSERT grant covers only these 6 columns.
  const { error } = await client.from("merlin_contributions").insert({
    occurred_on: input.occurred_on,
    category: input.category,
    title: input.title,
    details: input.details,
    hours: input.hours,
    evidence_url: input.evidence_url,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteContribution(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_contributions").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

export async function addDocument(input: {
  title: string;
  url: string;
  category: DocumentCategory;
  note: string | null;
}): Promise<void> {
  const client = requireClient();
  // Column-level INSERT grant covers only these 4 columns.
  const { error } = await client.from("merlin_documents").insert({
    title: input.title,
    url: input.url,
    category: input.category,
    note: input.note,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteDocument(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_documents").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

// Owner actions

export async function addInvite(input: {
  email: string;
  role: MemberRole;
  note?: string | null;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_invites").insert({
    email: input.email.trim().toLowerCase(),
    role: input.role,
    note: input.note?.trim() ? input.note.trim() : null,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function removeInvite(email: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_invites").delete().eq("email", email);
  if (error) throw new Error(formatMerlinError(error));
}

export async function reviewContribution(input: {
  id: number;
  status: ContributionStatus;
  points: number | null;
  note: string | null;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc("merlin_review_contribution", {
    p_id: input.id,
    p_status: input.status,
    p_points: input.points,
    p_note: input.note,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function setMemberStatus(input: {
  user_id: string;
  role: MemberRole;
  active: boolean;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc("merlin_set_member", {
    p_user_id: input.user_id,
    p_role: input.role,
    p_active: input.active,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function createUpdate(input: {
  kind: UpdateKind;
  title: string;
  body: string | null;
  pinned: boolean;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_updates").insert({
    kind: input.kind,
    title: input.title,
    body: input.body,
    pinned: input.pinned,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function updatePinnedState(id: number, pinned: boolean): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from("merlin_updates")
    .update({ pinned })
    .eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteUpdate(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_updates").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

export async function saveKbSection(input: {
  key: string;
  title: string;
  body: string;
  sort: number;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_kb").upsert({
    key: input.key.trim().toLowerCase(),
    title: input.title.trim(),
    body: input.body,
    sort: input.sort,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteKbSection(key: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_kb").delete().eq("key", key);
  if (error) throw new Error(formatMerlinError(error));
}

export async function saveSetting(key: string, value: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_settings").upsert({
    key,
    value,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(formatMerlinError(error));
}

// ---------------------------------------------------------------- team links (owner writes, Archmages read)

export async function saveLink(input: {
  id?: number;
  title: string;
  url: string;
  kind: LinkKind;
  note: string | null;
  sort: number;
}): Promise<void> {
  const client = requireClient();
  const row = {
    title: input.title.trim(),
    url: input.url.trim(),
    kind: input.kind,
    note: input.note?.trim() ? input.note.trim() : null,
    sort: input.sort,
  };
  const { error } = input.id
    ? await client.from("merlin_links").update(row).eq("id", input.id)
    : await client.from("merlin_links").insert(row);
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteLink(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_links").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

// ---------------------------------------------------------------- tasks (owner writes; assignee moves status)

export async function saveTask(input: {
  id?: number;
  title: string;
  details: string | null;
  status: TaskStatus;
  assignee: string | null;
  due_on: string | null;
  sort: number;
}): Promise<void> {
  const client = requireClient();
  const row = {
    title: input.title.trim(),
    details: input.details?.trim() ? input.details.trim() : null,
    status: input.status,
    assignee: input.assignee || null,
    due_on: input.due_on || null,
    sort: input.sort,
    updated_at: new Date().toISOString(),
  };
  const { error } = input.id
    ? await client.from("merlin_tasks").update(row).eq("id", input.id)
    : await client.from("merlin_tasks").insert(row);
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteTask(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_tasks").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

/** Any Archmage on their own task, or the owner on any task. */
export async function setTaskStatus(id: number, status: TaskStatus): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc("merlin_set_task_status", {
    p_id: id,
    p_status: status,
  });
  if (error) throw new Error(formatMerlinError(error));
}

// ---------------------------------------------------------------- owner access checklist

export async function setAccess(input: {
  user_id: string;
  github_added?: boolean;
  drive_shared?: boolean;
  chat_added?: boolean;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc("merlin_set_access", {
    p_user_id: input.user_id,
    p_github: input.github_added ?? null,
    p_drive: input.drive_shared ?? null,
    p_chat: input.chat_added ?? null,
  });
  if (error) throw new Error(formatMerlinError(error));
}

// ---------------------------------------------------------------- outreach

export async function addOutreach(input: {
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
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_outreach").insert({
    occurred_on: input.occurred_on,
    channel: input.channel,
    people_reached: input.people_reached,
    audience: input.audience,
    outcome: input.outcome,
    sponsor_name: input.sponsor_name,
    sponsor_amount: input.sponsor_amount,
    sponsor_currency: input.sponsor_currency,
    details: input.details,
    evidence_url: input.evidence_url,
  });
  if (error) throw new Error(formatMerlinError(error));
}

export async function deleteOutreach(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_outreach").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

// ---------------------------------------------------------------- people record & transcripts

export async function savePerson(input: {
  id?: number;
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
}): Promise<void> {
  const client = requireClient();
  const row = {
    name: input.name,
    gender: input.gender,
    profession: input.profession,
    first_met: input.first_met,
    last_met: input.last_met,
    good_1: input.good_1,
    good_2: input.good_2,
    bad_1: input.bad_1,
    bad_2: input.bad_2,
    note: input.note,
  };
  const { error } = input.id
    ? await client.from("merlin_people").update(row).eq("id", input.id)
    : await client.from("merlin_people").insert(row);
  if (error) throw new Error(formatMerlinError(error));
}

export async function deletePerson(id: number): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("merlin_people").delete().eq("id", id);
  if (error) throw new Error(formatMerlinError(error));
}

const TRANSCRIPTS_BUCKET = "merlin-transcripts";
export const TRANSCRIPT_MAX_BYTES = 10 * 1024 * 1024;

const TRANSCRIPT_CONTENT_TYPES: Record<string, string> = {
  txt: "text/plain",
  md: "text/markdown",
  json: "application/json",
  pdf: "application/pdf",
};

export function validateTranscriptFile(
  file: File,
): { ok: true; ext: string; contentType: string } | { ok: false; error: string } {
  const match = /\.([A-Za-z0-9]+)$/.exec(file.name.trim());
  const ext = match ? match[1].toLowerCase() : "";
  const contentType = TRANSCRIPT_CONTENT_TYPES[ext];
  if (!contentType) {
    return { ok: false, error: "File must be .txt, .md, .json, or .pdf." };
  }
  if (file.size <= 0) {
    return { ok: false, error: "That file appears to be empty." };
  }
  if (file.size > TRANSCRIPT_MAX_BYTES) {
    return { ok: false, error: "File must be 10 MB or smaller." };
  }
  return { ok: true, ext, contentType };
}

export async function uploadTranscript(input: {
  kind: TranscriptKind;
  title: string;
  note: string | null;
  file: File;
}): Promise<void> {
  const client = requireClient();
  const check = validateTranscriptFile(input.file);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  const authUserId = sessionData.session?.user.id;
  if (sessionError || !authUserId) {
    throw new Error("You must be signed in to upload a transcript.");
  }

  const path = `${authUserId}/${crypto.randomUUID()}.${check.ext}`;
  const { error: uploadError } = await client.storage
    .from(TRANSCRIPTS_BUCKET)
    .upload(path, input.file, {
      contentType: check.contentType,
      upsert: false,
    });
  if (uploadError) throw new Error(formatMerlinError(uploadError));

  const { error: insertError } = await client.from("merlin_transcripts").insert({
    kind: input.kind,
    title: input.title,
    path,
    note: input.note,
  });
  if (insertError) {
    await client.storage.from(TRANSCRIPTS_BUCKET).remove([path]).catch(() => {});
    throw new Error(formatMerlinError(insertError));
  }
}

/** Members-only welcome text (merlin_kb key "welcome"); null when missing or unreadable. */
export async function fetchWelcomeText(): Promise<string | null> {
  const client = requireClient();
  const { data, error } = await client
    .from("merlin_kb")
    .select("body")
    .eq("key", "welcome")
    .maybeSingle();
  if (error || !data) return null;
  const body = (data as { body: string | null }).body;
  return body && body.trim() ? body : null;
}

export async function getTranscriptUrl(path: string): Promise<string> {
  const client = requireClient();
  const { data, error } = await client.storage
    .from(TRANSCRIPTS_BUCKET)
    .createSignedUrl(path, 60);
  if (error || !data) throw new Error(formatMerlinError(error ?? "No link"));
  return data.signedUrl;
}

// ---------------------------------------------------------------- First Friend grant contribution

export async function grantContribution(input: {
  memberId: string;
  category: ContributionCategory;
  title: string;
  details: string | null;
  hours: number | null;
  points: number;
  occurredOn: string;
}): Promise<number> {
  const client = requireClient();
  const { data, error } = await client.rpc("merlin_grant_contribution", {
    p_member: input.memberId,
    p_category: input.category,
    p_title: input.title,
    p_details: input.details,
    p_hours: input.hours,
    p_points: input.points,
    p_occurred_on: input.occurredOn,
  });
  if (error) throw new Error(formatMerlinError(error));
  return Number(data);
}

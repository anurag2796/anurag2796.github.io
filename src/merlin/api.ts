import { supabase } from "./supabase";
import type {
  ContributionCategory,
  ContributionStatus,
  DashboardData,
  DocumentCategory,
  MemberRole,
  MerlinContribution,
  MerlinDocument,
  MerlinEquityRow,
  MerlinInvite,
  MerlinKbRow,
  MerlinMember,
  MerlinMemberPrivate,
  MerlinSetting,
  MerlinUpdate,
  MerlinWaitlistEntry,
  PrivateOnboardingInput,
  PublicOnboardingInput,
  UpdateKind,
} from "./types";

function requireClient() {
  if (!supabase) {
    throw new Error("Merlin backend is not configured yet.");
  }
  return supabase;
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

  if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("429")) {
    return "Too many attempts right now. Please wait a minute and try again.";
  }
  if (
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

export async function joinWaitlist(
  email: string,
  name?: string,
  note?: string,
): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc("merlin_join_waitlist", {
    p_email: email.trim(),
    p_name: name?.trim() ? name.trim() : null,
    p_note: note?.trim() ? note.trim() : null,
  });
  if (error) throw new Error(formatMerlinError(error));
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

export async function verifySignInOtp(email: string, token: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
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

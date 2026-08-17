"use server";

import { revalidatePath } from "next/cache";
import { fetchGitHubUser } from "@/lib/github";
import {
  clearSessionCookie,
  getCurrentVoter,
  setSessionCookie,
} from "@/lib/session";
import { toggleVote, upsertVoter } from "@/lib/votes";

export type SignInState = { error: string | null };

export async function signInAction(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const username = String(formData.get("username") ?? "").trim();
  const lookup = await fetchGitHubUser(username);

  if (!lookup.ok) {
    return { error: lookup.error };
  }

  const voter = upsertVoter(lookup.user);
  await setSessionCookie(voter.sessionToken);
  revalidatePath("/");

  return { error: null };
}

export async function signOutAction(): Promise<void> {
  await clearSessionCookie();
  revalidatePath("/");
}

export type ToggleState = { ok: boolean; error: string | null; likes: string[] };

export async function toggleVoteAction(designId: string): Promise<ToggleState> {
  const voter = await getCurrentVoter();

  if (!voter) {
    return { ok: false, error: "Your session ended. Enter your username again.", likes: [] };
  }

  const result = toggleVote(voter.id, designId);
  revalidatePath("/");
  revalidatePath("/stats");

  return {
    ok: result.ok,
    error: result.ok ? null : result.error,
    likes: result.likes,
  };
}

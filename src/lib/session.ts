import { cookies } from "next/headers";
import { getVoterByToken, type Voter } from "@/lib/votes";

export const SESSION_COOKIE = "pookalam_session";

/** Read the voter of the current browser session. */
export async function getCurrentVoter(): Promise<Voter | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  return getVoterByToken(token);
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();

  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

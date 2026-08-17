export type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string;
};

export type GitHubLookup =
  | { ok: true; user: GitHubUser }
  | { ok: false; error: string };

const USERNAME_PATTERN = /^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/;

/** Test the format of a GitHub username before you call the API. */
export function isValidUsernameFormat(username: string): boolean {
  return USERNAME_PATTERN.test(username);
}

/** Read a GitHub user from the public API. */
export async function fetchGitHubUser(username: string): Promise<GitHubLookup> {
  const trimmed = username.trim();

  if (!trimmed) {
    return { ok: false, error: "Enter your GitHub username." };
  }

  if (!isValidUsernameFormat(trimmed)) {
    return { ok: false, error: "That is not a GitHub username format." };
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "ohc-pookalam-vote",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let response: Response;

  try {
    response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(trimmed)}`,
      { headers, cache: "no-store" },
    );
  } catch {
    return { ok: false, error: "GitHub is not reachable. Try again." };
  }

  if (response.status === 404) {
    return { ok: false, error: `No GitHub user has the name "${trimmed}".` };
  }

  if (response.status === 403 || response.status === 429) {
    return { ok: false, error: "GitHub blocked the request. Wait, then retry." };
  }

  if (!response.ok) {
    return { ok: false, error: `GitHub replied with the code ${response.status}.` };
  }

  const data = (await response.json()) as {
    id: number;
    login: string;
    name: string | null;
    avatar_url: string;
    type: string;
  };

  if (data.type !== "User") {
    return { ok: false, error: "That account is not a person. Use a user account." };
  }

  return {
    ok: true,
    user: {
      id: data.id,
      login: data.login,
      name: data.name,
      avatarUrl: data.avatar_url,
    },
  };
}

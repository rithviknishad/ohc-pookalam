import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { DESIGNS, MAX_LIKES_PER_VOTER, isDesignId } from "@/lib/designs";
import type { GitHubUser } from "@/lib/github";

export type Voter = {
  id: number;
  githubId: number;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  sessionToken: string;
  createdAt: string;
  lastSeenAt: string;
};

type VoterRow = {
  id: number;
  github_id: number;
  username: string;
  name: string | null;
  avatar_url: string | null;
  session_token: string;
  created_at: string;
  last_seen_at: string;
};

function toVoter(row: VoterRow): Voter {
  return {
    id: row.id,
    githubId: row.github_id,
    username: row.username,
    name: row.name,
    avatarUrl: row.avatar_url,
    sessionToken: row.session_token,
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at,
  };
}

/** Create the voter, or update the stored profile of a known voter. */
export function upsertVoter(user: GitHubUser): Voter {
  const existing = db
    .prepare<[number], VoterRow>("SELECT * FROM voters WHERE github_id = ?")
    .get(user.id);

  if (existing) {
    db.prepare(
      `UPDATE voters
          SET username = ?, name = ?, avatar_url = ?, last_seen_at = datetime('now')
        WHERE id = ?`,
    ).run(user.login, user.name, user.avatarUrl, existing.id);

    return toVoter({
      ...existing,
      username: user.login,
      name: user.name,
      avatar_url: user.avatarUrl,
    });
  }

  const token = randomBytes(32).toString("hex");

  const info = db
    .prepare(
      `INSERT INTO voters (github_id, username, name, avatar_url, session_token)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(user.id, user.login, user.name, user.avatarUrl, token);

  return getVoterById(Number(info.lastInsertRowid))!;
}

export function getVoterById(id: number): Voter | null {
  const row = db
    .prepare<[number], VoterRow>("SELECT * FROM voters WHERE id = ?")
    .get(id);
  return row ? toVoter(row) : null;
}

export function getVoterByToken(token: string): Voter | null {
  const row = db
    .prepare<[string], VoterRow>("SELECT * FROM voters WHERE session_token = ?")
    .get(token);
  return row ? toVoter(row) : null;
}

export function getVotesOfVoter(voterId: number): string[] {
  return db
    .prepare<[number], { design_id: string }>(
      "SELECT design_id FROM votes WHERE voter_id = ? ORDER BY created_at",
    )
    .all(voterId)
    .map((row) => row.design_id);
}

export type ToggleResult =
  | { ok: true; liked: boolean; likes: string[] }
  | { ok: false; error: string; likes: string[] };

/** Add or remove one like. Keep the count at or below the limit. */
export function toggleVote(voterId: number, designId: string): ToggleResult {
  if (!isDesignId(designId)) {
    return { ok: false, error: "That design does not exist.", likes: getVotesOfVoter(voterId) };
  }

  const run = db.transaction((): ToggleResult => {
    const existing = db
      .prepare<[number, string], { id: number }>(
        "SELECT id FROM votes WHERE voter_id = ? AND design_id = ?",
      )
      .get(voterId, designId);

    if (existing) {
      db.prepare("DELETE FROM votes WHERE id = ?").run(existing.id);
      return { ok: true, liked: false, likes: getVotesOfVoter(voterId) };
    }

    const { count } = db
      .prepare<[number], { count: number }>(
        "SELECT COUNT(*) AS count FROM votes WHERE voter_id = ?",
      )
      .get(voterId)!;

    if (count >= MAX_LIKES_PER_VOTER) {
      return {
        ok: false,
        error: `You can like a maximum of ${MAX_LIKES_PER_VOTER} designs. Remove one like first.`,
        likes: getVotesOfVoter(voterId),
      };
    }

    db.prepare("INSERT INTO votes (voter_id, design_id) VALUES (?, ?)").run(
      voterId,
      designId,
    );

    return { ok: true, liked: true, likes: getVotesOfVoter(voterId) };
  });

  return run();
}

export function getLikeCounts(): Map<string, number> {
  const rows = db
    .prepare<[], { design_id: string; count: number }>(
      "SELECT design_id, COUNT(*) AS count FROM votes GROUP BY design_id",
    )
    .all();

  return new Map(rows.map((row) => [row.design_id, row.count]));
}

export function getTotals() {
  const voters = db
    .prepare<[], { count: number }>("SELECT COUNT(*) AS count FROM voters")
    .get()!.count;

  const votes = db
    .prepare<[], { count: number }>("SELECT COUNT(*) AS count FROM votes")
    .get()!.count;

  const activeVoters = db
    .prepare<[], { count: number }>(
      "SELECT COUNT(DISTINCT voter_id) AS count FROM votes",
    )
    .get()!.count;

  return {
    voters,
    votes,
    activeVoters,
    designs: DESIGNS.length,
    capacity: voters * MAX_LIKES_PER_VOTER,
  };
}

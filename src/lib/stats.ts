import { db } from "@/lib/db";
import { DESIGNS, MAX_LIKES_PER_VOTER, getDesign } from "@/lib/designs";
import { getTotals } from "@/lib/votes";

export type DesignVoter = {
  username: string;
  avatarUrl: string | null;
};

export type LeaderboardRow = {
  rank: number;
  designId: string;
  label: string;
  number: number;
  image: string;
  likes: number;
  /** The share of the voters who liked this design, from 0 to 100. */
  reach: number;
  /** The share of all likes that went to this design, from 0 to 100. */
  share: number;
  voters: DesignVoter[];
  firstLikeAt: string | null;
  lastLikeAt: string | null;
};

export type VoterRow = {
  username: string;
  name: string | null;
  avatarUrl: string | null;
  likes: number;
  designs: { id: string; label: string; number: number }[];
  joinedAt: string;
  lastVoteAt: string | null;
};

export type PairRow = {
  a: { id: string; label: string; number: number };
  b: { id: string; label: string; number: number };
  count: number;
};

export type TimelinePoint = {
  bucket: string;
  votes: number;
};

export type UsageBucket = {
  used: number;
  voters: number;
};

export type Stats = {
  totals: ReturnType<typeof getTotals>;
  leaderboard: LeaderboardRow[];
  voters: VoterRow[];
  pairs: PairRow[];
  timeline: TimelinePoint[];
  usage: UsageBucket[];
  /** The gap in likes between rank 1 and rank 2. */
  margin: number;
  /** True when 2 or more designs share rank 1. */
  tieAtTop: boolean;
  /** The number of designs with no like. */
  designsWithoutLikes: number;
  /** The mean number of likes that a voter used. */
  averageLikesPerVoter: number;
};

export function getStats(): Stats {
  const totals = getTotals();

  const likeRows = db
    .prepare<
      [],
      {
        design_id: string;
        likes: number;
        first_like_at: string;
        last_like_at: string;
      }
    >(
      `SELECT design_id,
              COUNT(*)      AS likes,
              MIN(created_at) AS first_like_at,
              MAX(created_at) AS last_like_at
         FROM votes
        GROUP BY design_id`,
    )
    .all();

  const likeById = new Map(likeRows.map((row) => [row.design_id, row]));

  const voterRows = db
    .prepare<[], { design_id: string; username: string; avatar_url: string | null }>(
      `SELECT v.design_id AS design_id,
              u.username  AS username,
              u.avatar_url AS avatar_url
         FROM votes v
         JOIN voters u ON u.id = v.voter_id
        ORDER BY u.username COLLATE NOCASE`,
    )
    .all();

  const votersByDesign = new Map<string, DesignVoter[]>();
  for (const row of voterRows) {
    const list = votersByDesign.get(row.design_id) ?? [];
    list.push({ username: row.username, avatarUrl: row.avatar_url });
    votersByDesign.set(row.design_id, list);
  }

  const unranked = DESIGNS.map((design) => {
    const stat = likeById.get(design.id);
    const likes = stat?.likes ?? 0;

    return {
      designId: design.id,
      label: design.label,
      number: design.number,
      image: design.image,
      likes,
      reach: totals.activeVoters ? (likes / totals.activeVoters) * 100 : 0,
      share: totals.votes ? (likes / totals.votes) * 100 : 0,
      voters: votersByDesign.get(design.id) ?? [],
      firstLikeAt: stat?.first_like_at ?? null,
      lastLikeAt: stat?.last_like_at ?? null,
    };
  }).sort((a, b) => b.likes - a.likes || a.number - b.number);

  // Equal like counts get the same rank.
  const leaderboard: LeaderboardRow[] = [];
  let rank = 0;
  let previousLikes = Number.NaN;

  unranked.forEach((row, index) => {
    if (row.likes !== previousLikes) {
      rank = index + 1;
      previousLikes = row.likes;
    }
    leaderboard.push({ rank, ...row });
  });

  const voters: VoterRow[] = db
    .prepare<
      [],
      {
        username: string;
        name: string | null;
        avatar_url: string | null;
        created_at: string;
        likes: number;
        last_vote_at: string | null;
        design_ids: string | null;
      }
    >(
      `SELECT u.username         AS username,
              u.name             AS name,
              u.avatar_url       AS avatar_url,
              u.created_at       AS created_at,
              COUNT(v.id)        AS likes,
              MAX(v.created_at)  AS last_vote_at,
              GROUP_CONCAT(v.design_id) AS design_ids
         FROM voters u
         LEFT JOIN votes v ON v.voter_id = u.id
        GROUP BY u.id
        ORDER BY likes DESC, u.created_at ASC`,
    )
    .all()
    .map((row) => ({
      username: row.username,
      name: row.name,
      avatarUrl: row.avatar_url,
      likes: row.likes,
      joinedAt: row.created_at,
      lastVoteAt: row.last_vote_at,
      designs: (row.design_ids ? row.design_ids.split(",") : [])
        .map((id) => getDesign(id))
        .filter((design) => design !== undefined)
        .map((design) => ({
          id: design.id,
          label: design.label,
          number: design.number,
        })),
    }));

  const pairs: PairRow[] = db
    .prepare<[], { a: string; b: string; count: number }>(
      `SELECT x.design_id AS a, y.design_id AS b, COUNT(*) AS count
         FROM votes x
         JOIN votes y ON y.voter_id = x.voter_id AND y.design_id > x.design_id
        GROUP BY a, b
        HAVING count > 1
        ORDER BY count DESC, a ASC, b ASC
        LIMIT 12`,
    )
    .all()
    .map((row) => {
      const a = getDesign(row.a)!;
      const b = getDesign(row.b)!;
      return {
        a: { id: a.id, label: a.label, number: a.number },
        b: { id: b.id, label: b.label, number: b.number },
        count: row.count,
      };
    });

  const timeline: TimelinePoint[] = db
    .prepare<[], { bucket: string; votes: number }>(
      `SELECT strftime('%Y-%m-%d %H:00', created_at) AS bucket, COUNT(*) AS votes
         FROM votes
        GROUP BY bucket
        ORDER BY bucket`,
    )
    .all();

  const usageRows = db
    .prepare<[], { used: number; voters: number }>(
      `SELECT used, COUNT(*) AS voters
         FROM (SELECT u.id AS id, COUNT(v.id) AS used
                 FROM voters u
                 LEFT JOIN votes v ON v.voter_id = u.id
                GROUP BY u.id)
        GROUP BY used`,
    )
    .all();

  const usageMap = new Map(usageRows.map((row) => [row.used, row.voters]));
  const usage: UsageBucket[] = Array.from(
    { length: MAX_LIKES_PER_VOTER + 1 },
    (_, used) => ({ used, voters: usageMap.get(used) ?? 0 }),
  );

  const top = leaderboard[0]?.likes ?? 0;
  const runnerUp = leaderboard.find((row) => row.likes < top)?.likes ?? 0;

  return {
    totals,
    leaderboard,
    voters,
    pairs,
    timeline,
    usage,
    margin: top - runnerUp,
    tieAtTop: leaderboard.filter((row) => row.likes === top).length > 1 && top > 0,
    designsWithoutLikes: leaderboard.filter((row) => row.likes === 0).length,
    averageLikesPerVoter: totals.voters ? totals.votes / totals.voters : 0,
  };
}

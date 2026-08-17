import Image from "next/image";
import Link from "next/link";
import { Crown, Medal, Trophy, Users, Vote } from "lucide-react";
import { Badge } from "@/components/careui/badge";
import { Button } from "@/components/careui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/careui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/careui/table";
import { SiteHeader } from "@/components/site-header";
import {
  LikeUsageChart,
  LikesByDesignChart,
  VotesOverTimeChart,
} from "@/components/stats-charts";
import { VoterChip } from "@/components/voter-chip";
import { MAX_LIKES_PER_VOTER } from "@/lib/designs";
import { getCurrentVoter } from "@/lib/session";
import { getStats } from "@/lib/stats";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Results · Onam Pookalam Vote" };

function percent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export default async function StatsPage() {
  const voter = await getCurrentVoter();
  const stats = getStats();
  const { totals, leaderboard } = stats;
  const podium = leaderboard.slice(0, 3);
  const topLikes = leaderboard[0]?.likes ?? 0;

  return (
    <>
      <SiteHeader voter={voter} showStatsLink={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Results
            </h1>
            <p className="text-soft-foreground mt-2 max-w-2xl text-sm">
              The summary is first. The detailed analysis is below it. Each voter
              can like a maximum of {MAX_LIKES_PER_VOTER} designs.
            </p>
          </div>

          <Button variant="secondary" size="sm" render={<Link href="/" />}>
            Back to the vote
          </Button>
        </section>

        {totals.votes === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No vote is recorded</CardTitle>
              <CardDescription>
                The results show here after the first voter likes a design.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <>
            {/* Summary */}
            <section aria-labelledby="summary" className="mb-12">
              <h2 id="summary" className="sr-only">
                Summary
              </h2>

              <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <MetricCard
                  icon={<Trophy className="size-4" />}
                  label="Leader"
                  value={leaderboard[0]?.label ?? "—"}
                  hint={`${topLikes} likes · ${percent(leaderboard[0]?.reach ?? 0)} of voters`}
                />
                <MetricCard
                  icon={<Users className="size-4" />}
                  label="Voters"
                  value={String(totals.voters)}
                  hint={`${totals.activeVoters} voters used 1 like or more`}
                />
                <MetricCard
                  icon={<Vote className="size-4" />}
                  label="Likes"
                  value={String(totals.votes)}
                  hint={`${totals.capacity} likes were available`}
                />
                <MetricCard
                  icon={<Medal className="size-4" />}
                  label="Lead margin"
                  value={stats.tieAtTop ? "Tie" : `+${stats.margin}`}
                  hint={
                    stats.tieAtTop
                      ? "2 designs or more share rank 1"
                      : "Likes above rank 2"
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {podium.map((row, index) => (
                  <Card
                    key={row.designId}
                    className={cn(
                      "overflow-hidden",
                      index === 0 && "border-primary ring-primary/25 ring-2",
                    )}
                  >
                    <div className="relative aspect-square w-full">
                      <Image
                        src={row.image}
                        alt={row.label}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                        priority={index === 0}
                      />
                      <Badge
                        variant={index === 0 ? "primary" : "neutral"}
                        size="lg"
                        solid={index === 0}
                        className="absolute top-3 left-3 shadow"
                      >
                        {index === 0 ? <Crown /> : null}
                        Rank {row.rank}
                      </Badge>
                    </div>

                    <CardHeader>
                      <CardTitle>{row.label}</CardTitle>
                      <CardDescription>
                        {row.likes} likes · {percent(row.reach)} of the voters
                      </CardDescription>
                    </CardHeader>

                    <CardContent>
                      <Meter value={topLikes ? (row.likes / topLikes) * 100 : 0} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* In-depth analysis */}
            <section aria-labelledby="analysis" className="flex flex-col gap-8">
              <h2 id="analysis" className="text-xl font-semibold tracking-tight">
                In-depth analysis
              </h2>

              <Card>
                <CardHeader>
                  <CardTitle>Likes for each design</CardTitle>
                  <CardDescription>
                    The bars follow the rank order. The green bar is the leader.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <LikesByDesignChart
                    data={leaderboard.map((row) => ({
                      name: String(row.number).padStart(2, "0"),
                      likes: row.likes,
                      top: row.likes === topLikes && topLikes > 0,
                    }))}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Full leaderboard</CardTitle>
                  <CardDescription>
                    Reach is the share of active voters that liked the design.
                    Share is the part of all likes that the design holds.
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-14">Rank</TableHead>
                        <TableHead>Design</TableHead>
                        <TableHead className="w-20 text-right">Likes</TableHead>
                        <TableHead className="w-24 text-right">Reach</TableHead>
                        <TableHead className="w-24 text-right">Share</TableHead>
                        <TableHead className="w-56">Progress</TableHead>
                        <TableHead>Voters</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaderboard.map((row) => (
                        <TableRow key={row.designId}>
                          <TableCell className="font-mono tabular-nums">
                            {row.rank}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Image
                                src={row.image}
                                alt={row.label}
                                width={40}
                                height={40}
                                className="size-10 rounded-md object-cover"
                              />
                              <span className="font-medium">{row.label}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {row.likes}
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {percent(row.reach)}
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {percent(row.share)}
                          </TableCell>
                          <TableCell>
                            <Meter
                              value={topLikes ? (row.likes / topLikes) * 100 : 0}
                            />
                          </TableCell>
                          <TableCell>
                            {row.voters.length ? (
                              <div className="flex flex-wrap gap-1">
                                {row.voters.map((entry) => (
                                  <VoterChip
                                    key={entry.username}
                                    username={entry.username}
                                    avatarUrl={entry.avatarUrl}
                                  />
                                ))}
                              </div>
                            ) : (
                              <span className="text-soft-foreground text-xs">
                                No like
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>How many likes each voter used</CardTitle>
                    <CardDescription>
                      {stats.averageLikesPerVoter.toFixed(2)} likes is the mean for
                      each registered voter.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <LikeUsageChart
                      data={stats.usage.map((bucket) => ({
                        label: `${bucket.used} like${bucket.used === 1 ? "" : "s"}`,
                        voters: bucket.voters,
                      }))}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Likes over time</CardTitle>
                    <CardDescription>
                      Each point holds the likes of 1 hour.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <VotesOverTimeChart data={stats.timeline} />
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Designs that voters pick together</CardTitle>
                    <CardDescription>
                      A high count shows that the 2 designs attract the same
                      voters.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="px-0">
                    {stats.pairs.length ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Pair</TableHead>
                            <TableHead className="w-28 text-right">
                              Voters
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {stats.pairs.map((pair) => (
                            <TableRow key={`${pair.a.id}-${pair.b.id}`}>
                              <TableCell>
                                <span className="flex items-center gap-2 text-sm">
                                  <Badge variant="neutral" size="sm">
                                    {pair.a.label}
                                  </Badge>
                                  <span className="text-soft-foreground">+</span>
                                  <Badge variant="neutral" size="sm">
                                    {pair.b.label}
                                  </Badge>
                                </span>
                              </TableCell>
                              <TableCell className="text-right font-mono tabular-nums">
                                {pair.count}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-soft-foreground px-6 text-sm">
                        No pair has 2 voters or more.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Health of the result</CardTitle>
                    <CardDescription>
                      Read these numbers before you select the final design.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3 text-sm">
                    <Fact
                      label="Designs with no like"
                      value={`${stats.designsWithoutLikes} of ${totals.designs}`}
                    />
                    <Fact
                      label="Voters who used all likes"
                      value={String(
                        stats.usage.find((b) => b.used === MAX_LIKES_PER_VOTER)
                          ?.voters ?? 0,
                      )}
                    />
                    <Fact
                      label="Voters who used no like"
                      value={String(
                        stats.usage.find((b) => b.used === 0)?.voters ?? 0,
                      )}
                    />
                    <Fact
                      label="Likes used of the capacity"
                      value={`${totals.votes} of ${totals.capacity}`}
                    />
                    <Fact
                      label="Rank 1 is stable"
                      value={
                        stats.tieAtTop
                          ? "No. A tie is at rank 1."
                          : stats.margin >= 2
                            ? "Yes. The lead is 2 likes or more."
                            : "Weak. The lead is 1 like."
                      }
                    />
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Voters</CardTitle>
                  <CardDescription>
                    Each row shows the designs that the voter liked.
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Voter</TableHead>
                        <TableHead className="w-20 text-right">Likes</TableHead>
                        <TableHead>Designs</TableHead>
                        <TableHead className="w-44">Last like</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.voters.map((row) => (
                        <TableRow key={row.username}>
                          <TableCell>
                            <VoterChip
                              username={row.username}
                              avatarUrl={row.avatarUrl}
                            />
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {row.likes}
                          </TableCell>
                          <TableCell>
                            {row.designs.length ? (
                              <div className="flex flex-wrap gap-1">
                                {row.designs.map((design) => (
                                  <Badge
                                    key={design.id}
                                    variant="primary"
                                    size="xs"
                                  >
                                    {design.label}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <span className="text-soft-foreground text-xs">
                                No like
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-soft-foreground font-mono text-xs">
                            {row.lastVoteAt ?? "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </section>
          </>
        )}
      </main>

      <footer className="text-soft-foreground border-border mt-8 border-t px-4 py-6 text-center text-xs sm:px-6">
        Onam pookalam vote · OHC Network
      </footer>
    </>
  );
}

function MetricCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          {icon}
          {label}
        </CardDescription>
        <CardTitle className="text-xl">{value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-soft-foreground text-xs">{hint}</p>
      </CardContent>
    </Card>
  );
}

function Meter({ value }: { value: number }) {
  return (
    <div
      role="meter"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="bg-muted h-1.5 w-full overflow-hidden rounded-full"
    >
      <div
        className="bg-primary h-full rounded-full"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-soft-border flex items-baseline justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-soft-foreground">{label}</span>
      <span className="font-mono text-sm font-medium tabular-nums">{value}</span>
    </div>
  );
}

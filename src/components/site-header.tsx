import Link from "next/link";
import { BarChart3, Flower2 } from "lucide-react";
import { Button } from "@/components/careui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { VoterMenu } from "@/components/voter-menu";
import type { Voter } from "@/lib/votes";

export function SiteHeader({
  voter,
  likeCount,
  maxLikes,
  showStatsLink = true,
}: {
  voter: Voter | null;
  likeCount?: number;
  maxLikes?: number;
  showStatsLink?: boolean;
}) {
  return (
    <header className="bg-background/80 border-border sticky top-0 z-30 border-b backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="bg-primary text-primary-foreground rounded-squircle-md flex size-9 items-center justify-center">
            <Flower2 className="size-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight">
              Onam Pookalam Vote
            </span>
            <span className="text-soft-foreground hidden text-xs sm:block">
              OHC Network
            </span>
          </span>
        </Link>

        <div className="flex-1" />

        {typeof likeCount === "number" && typeof maxLikes === "number" ? (
          <span className="text-soft-foreground hidden font-mono text-xs tabular-nums sm:block">
            {likeCount} of {maxLikes} likes used
          </span>
        ) : null}

        {showStatsLink ? (
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/stats" />}
          >
            <BarChart3 data-icon="inline-start" />
            Stats
          </Button>
        ) : null}

        <ThemeToggle />

        {voter ? <VoterMenu voter={voter} /> : null}
      </div>
    </header>
  );
}

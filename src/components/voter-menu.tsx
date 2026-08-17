import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/careui/avatar";
import { Button } from "@/components/careui/button";
import type { Voter } from "@/lib/votes";

export function VoterMenu({ voter }: { voter: Voter }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar size="sm" shape="circle">
        {voter.avatarUrl ? (
          <AvatarImage src={voter.avatarUrl} alt={voter.username} />
        ) : null}
        <AvatarFallback>{voter.username.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>

      <span className="hidden font-mono text-xs sm:block">{voter.username}</span>

      <form action={signOutAction}>
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          aria-label="Sign out"
        >
          <LogOut />
        </Button>
      </form>
    </div>
  );
}

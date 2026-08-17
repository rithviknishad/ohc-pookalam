import { Avatar, AvatarFallback, AvatarImage } from "@/components/careui/avatar";
import { cn } from "@/lib/utils";

export type VoterChipProps = {
  username: string;
  avatarUrl: string | null;
  className?: string;
};

/** A small pill that shows the avatar and the name of 1 GitHub user. */
export function VoterChip({ username, avatarUrl, className }: VoterChipProps) {
  return (
    <a
      href={`https://github.com/${username}`}
      target="_blank"
      rel="noreferrer"
      title={username}
      className={cn(
        "border-strong-border/40 bg-muted-background text-accent-foreground hover:bg-strong-background/60 inline-flex items-center gap-1.5 rounded-full border py-0.5 pr-2 pl-0.5 transition",
        className,
      )}
    >
      <Avatar size="sm" shape="circle" className="size-5">
        {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
        <AvatarFallback className="text-[10px]">
          {username.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className="font-mono text-[11px] leading-none">{username}</span>
    </a>
  );
}

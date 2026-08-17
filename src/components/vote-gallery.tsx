"use client";

import * as React from "react";
import Image from "next/image";
import { Check, Heart, Loader2, Maximize2 } from "lucide-react";
import { toast } from "sonner";
import { toggleVoteAction } from "@/app/actions";
import { Badge } from "@/components/careui/badge";
import { Button } from "@/components/careui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/careui/dialog";
import { MAX_LIKES_PER_VOTER, type Design } from "@/lib/designs";
import { cn } from "@/lib/utils";

export function VoteGallery({
  designs,
  initialLikes,
}: {
  designs: Design[];
  initialLikes: string[];
}) {
  const [likes, setLikes] = React.useState<string[]>(initialLikes);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState<Design | null>(null);

  const remaining = MAX_LIKES_PER_VOTER - likes.length;

  async function toggle(design: Design) {
    if (busyId) {
      return;
    }

    const liked = likes.includes(design.id);

    if (!liked && remaining === 0) {
      toast.error(`You used all ${MAX_LIKES_PER_VOTER} likes.`, {
        description: "Remove 1 like, then like another design.",
      });
      return;
    }

    setBusyId(design.id);
    const result = await toggleVoteAction(design.id);
    setBusyId(null);
    setLikes(result.likes);

    if (!result.ok) {
      toast.error(result.error ?? "The vote did not save.");
      return;
    }

    toast.success(
      liked ? `You removed the like on ${design.label}.` : `You liked ${design.label}.`,
    );
  }

  return (
    <>
      <LikeCounter likes={likes.length} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {designs.map((design) => {
          const liked = likes.includes(design.id);
          const busy = busyId === design.id;
          const blocked = !liked && remaining === 0;

          return (
            <article
              key={design.id}
              className={cn(
                "bg-card rounded-squircle-xl group relative flex flex-col overflow-hidden border shadow-sm transition",
                liked
                  ? "border-primary ring-primary/30 ring-2"
                  : "border-border hover:border-strong-border",
              )}
            >
              <div className="bg-muted-background relative aspect-square w-full">
                <Image
                  src={design.image}
                  alt={design.label}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                  priority={design.number <= 4}
                />

                <Badge
                  variant="neutral"
                  size="sm"
                  className="absolute top-2 left-2 font-mono shadow-sm"
                >
                  {String(design.number).padStart(2, "0")}
                </Badge>

                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={`Open a large view of ${design.label}`}
                  className="absolute top-2 right-2 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                  onClick={() => setPreview(design)}
                >
                  <Maximize2 />
                </Button>

                {liked ? (
                  <span className="bg-primary text-primary-foreground absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-full shadow">
                    <Check className="size-4" />
                  </span>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2 p-3">
                <span className="text-sm font-semibold">{design.label}</span>

                <Button
                  size="sm"
                  variant={liked ? "default" : "secondary"}
                  disabled={busy || blocked}
                  onClick={() => toggle(design)}
                  aria-pressed={liked}
                >
                  {busy ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Heart className={cn(liked && "fill-current")} />
                  )}
                  {liked ? "Liked" : "Like"}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{preview?.label ?? "Design"}</DialogTitle>
          </DialogHeader>

          {preview ? (
            <div className="relative mt-4 aspect-square w-full overflow-hidden rounded-lg">
              <Image
                src={preview.image}
                alt={preview.label}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function LikeCounter({ likes }: { likes: number }) {
  return (
    <div className="bg-card rounded-squircle-lg mb-6 flex flex-wrap items-center gap-3 border p-4">
      <span className="text-sm font-semibold">Your likes</span>

      <div className="flex items-center gap-1.5">
        {Array.from({ length: MAX_LIKES_PER_VOTER }, (_, index) => (
          <span
            key={index}
            className={cn(
              "flex size-7 items-center justify-center rounded-full border",
              index < likes
                ? "border-primary bg-primary text-primary-foreground"
                : "border-strong-border text-disabled-foreground",
            )}
          >
            <Heart className={cn("size-3.5", index < likes && "fill-current")} />
          </span>
        ))}
      </div>

      <span className="text-soft-foreground font-mono text-xs tabular-nums">
        {likes} of {MAX_LIKES_PER_VOTER} used
      </span>

      <span className="text-soft-foreground ml-auto text-xs">
        The vote counts stay hidden until the vote ends.
      </span>
    </div>
  );
}

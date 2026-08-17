import { SignInForm } from "@/components/sign-in-form";
import { SiteHeader } from "@/components/site-header";
import { VoteGallery } from "@/components/vote-gallery";
import { DESIGNS, MAX_LIKES_PER_VOTER } from "@/lib/designs";
import { getCurrentVoter } from "@/lib/session";
import { getVotesOfVoter } from "@/lib/votes";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const voter = await getCurrentVoter();
  const likes = voter ? getVotesOfVoter(voter.id) : [];

  return (
    <>
      <SiteHeader
        voter={voter}
        likeCount={voter ? likes.length : undefined}
        maxLikes={voter ? MAX_LIKES_PER_VOTER : undefined}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <section className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Choose the Onam pookalam design
          </h1>
          <p className="text-soft-foreground mt-2 max-w-2xl text-sm">
            {DESIGNS.length} designs are below. Like a maximum of{" "}
            {MAX_LIKES_PER_VOTER} designs. The design with the most likes becomes
            the final candidate.
          </p>
        </section>

        {voter ? (
          <VoteGallery designs={DESIGNS} initialLikes={likes} />
        ) : (
          <SignInForm />
        )}
      </main>

      <footer className="text-soft-foreground border-border mt-8 border-t px-4 py-6 text-center text-xs sm:px-6">
        Onam pookalam vote · OHC Network
      </footer>
    </>
  );
}

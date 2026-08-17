"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { signInAction, type SignInState } from "@/app/actions";
import { Button } from "@/components/careui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/careui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/careui/field";
import { Input } from "@/components/careui/input";
import { MAX_LIKES_PER_VOTER } from "@/lib/designs";

const INITIAL: SignInState = { error: null };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : null}
      {pending ? "Checking GitHub…" : "Start to vote"}
      {pending ? null : <ArrowRight data-icon="inline-end" />}
    </Button>
  );
}

export function SignInForm() {
  const [state, formAction] = useActionState(signInAction, INITIAL);

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Enter your GitHub username</CardTitle>
        <CardDescription>
          We use the username to count 1 vote for each person. You can like a
          maximum of {MAX_LIKES_PER_VOTER} designs.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="flex flex-col gap-5">
          <Field data-invalid={state.error ? true : undefined}>
            <FieldLabel htmlFor="username">GitHub username</FieldLabel>
            <Input
              id="username"
              name="username"
              placeholder="octocat"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              aria-invalid={state.error ? true : undefined}
            />
            {state.error ? (
              <FieldError>{state.error}</FieldError>
            ) : (
              <FieldDescription>
                The username must exist on github.com.
              </FieldDescription>
            )}
          </Field>

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}

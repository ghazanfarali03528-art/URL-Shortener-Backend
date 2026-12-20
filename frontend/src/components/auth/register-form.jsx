"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRightIcon, EyeIcon, EyeOffIcon, LockKeyholeIcon, MailIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { getApiErrorMessage, register } from "@/lib/api";
import { getAnonId, setToken } from "@/lib/session";

function safeNextPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid email address");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setPending(true);
    try {
      const data = await register({
        email,
        password,
        name: email.split("@")[0],
        anon_id: getAnonId(),
      });
      setToken(data.access_token);
      toast.success("Account created");
      router.replace(nextPath);
      router.refresh();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not create account"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Create account</h1>
        <p className="text-sm text-muted-foreground">Start with your email.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="register-email">Email</FieldLabel>
            <InputGroup className="h-11 rounded-xl bg-card">
              <InputGroupAddon className="pl-3">
                <MailIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="h-11"
              />
            </InputGroup>
          </Field>

          <Field>
            <FieldLabel htmlFor="register-password">Password</FieldLabel>
            <InputGroup className="h-11 rounded-xl bg-card">
              <InputGroupAddon className="pl-3">
                <LockKeyholeIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                className="h-11"
              />
              <InputGroupAddon align="inline-end" className="pr-1.5">
                <InputGroupButton
                  size="icon-sm"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="rounded-lg text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>

        <Button type="submit" size="2xl" className="w-full" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
          {!pending ? <ArrowRightIcon data-icon="inline-end" aria-hidden="true" /> : null}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-foreground/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

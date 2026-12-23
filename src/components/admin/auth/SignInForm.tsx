"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { fieldErrors, signInSchema } from "@/lib/schemas/auth";
import { AuthField } from "./AuthField";
import { SubmitButton } from "./SubmitButton";

export function SignInForm({ justRegistered = false }: { justRegistered?: boolean }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = signInSchema.safeParse({ identifier, password });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      // authorize() in auth options reads `identifier` (email or username)
      const res = await signIn("credentials", {
        identifier: parsed.data.identifier,
        password: parsed.data.password,
        redirect: false,
      });

      if (!res || res.error) {
        // One generic message, so the form doesn't reveal whether an account exists
        setFormError("Incorrect username/email or password.");
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setFormError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-space-md">
      {justRegistered && !formError && (
        <p role="status" className="rounded-lg bg-primary-container/15 px-space-md py-space-sm font-body-sm text-body-sm text-primary">
          Account created. Sign in to continue.
        </p>
      )}
      {formError && (
        <p role="alert" className="rounded-lg bg-error-container/30 px-space-md py-space-sm font-body-sm text-body-sm text-error">
          {formError}
        </p>
      )}

      <AuthField
        id="identifier"
        label="Username or email"
        type="text"
        autoComplete="username"
        autoFocus
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        error={errors.identifier}
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      <div className="pt-space-xs">
        <SubmitButton loading={loading}>{loading ? "Signing in..." : "Sign in"}</SubmitButton>
      </div>
    </form>
  );
}

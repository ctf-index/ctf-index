"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fieldErrors, signUpSchema } from "@/lib/schemas/auth";
import { AuthField } from "./AuthField";
import { SubmitButton } from "./SubmitButton";

export function SignUpForm({ inviteToken }: { inviteToken: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = signUpSchema.safeParse({ username, email, password });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/admin/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: inviteToken, ...parsed.data }),
      });

      if (res.ok) {
        router.replace("/admin/sign-in?registered=1");
        return;
      }

      // 403 invalid/expired/used invite, 409 username or email taken, 500 unexpected
      const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
      setFormError(typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.");
    } catch {
      setFormError("Network error. Please try again.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-space-md">
      {formError && (
        <p role="alert" className="rounded-lg bg-error-container/30 px-space-md py-space-sm font-body-sm text-body-sm text-error">
          {formError}
        </p>
      )}

      <AuthField
        id="username"
        label="Username"
        type="text"
        autoComplete="username"
        autoFocus
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        error={errors.username}
      />
      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      <div className="pt-space-xs">
        <SubmitButton loading={loading}>{loading ? "Creating account..." : "Create account"}</SubmitButton>
      </div>

      <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
        Already have an account?{" "}
        <Link href="/admin/sign-in" className="text-primary transition-colors hover:text-primary-fixed-dim">
          Sign in
        </Link>
      </p>
    </form>
  );
}

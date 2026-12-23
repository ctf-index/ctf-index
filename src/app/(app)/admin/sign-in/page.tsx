import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth/AuthCard";
import { SignInForm } from "@/components/admin/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign in — CTF Index Admin",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <AuthCard title="Sign in" subtitle="Access the admin console.">
      <SignInForm justRegistered={registered === "1"} />
    </AuthCard>
  );
}

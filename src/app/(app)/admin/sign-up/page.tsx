import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/auth/AuthCard";
import { SignUpForm } from "@/components/admin/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create admin account — CTF Index Admin",
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  const { invite } = await searchParams;

  if (!invite) {
    return (
      <AuthCard title="Invite required" subtitle="Admin accounts are created from an invite link.">
        <p className="mb-space-md font-body-sm text-body-sm text-on-surface-variant">
          Ask an existing admin to generate an invite link for you, then open it to create your account.
        </p>
        <Link href="/admin/sign-in" className="font-label-button text-label-button text-primary transition-colors hover:text-primary-fixed-dim">
          Back to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Create account" subtitle="You've been invited to join the CTF Index admin team.">
      <SignUpForm inviteToken={invite} />
    </AuthCard>
  );
}

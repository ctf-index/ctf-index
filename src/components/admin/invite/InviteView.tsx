"use client";

import { useState } from "react";
import { ContentCopyIcon, ErrorIcon, PersonAddIcon, Spinner } from "../../icons";
import { useAdminCanInvite } from "../AdminSidebar";
import { createInvite } from "@/lib/api/admin";

export function InviteView() {
  const canInvite = useAdminCanInvite();
  const [allowInvite, setAllowInvite] = useState(false);
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setStatus("busy");
    setError(null);
    try {
      const url = await createInvite(allowInvite);
      setInviteUrl(url);
      setCopied(false);
      setStatus("idle");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create invite");
      setStatus("error");
    }
  }

  async function copy() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API can be blocked; the link is still selectable text.
    }
  }

  if (!canInvite) {
    return (
      <div className="mx-auto flex w-full max-w-160 flex-col items-center gap-3 px-margin py-24 text-center">
        <ErrorIcon size={28} className="text-on-surface-variant" />
        <p className="font-body-md text-body-md text-on-surface">
          You don&apos;t have permission to invite new admins.
        </p>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Ask an admin who can invite others to send you an invite link instead.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col gap-6 px-margin py-5 md:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
          Invite Admin
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant md:font-body-md md:text-body-md">
          Generate a one-time link to create a new admin account.
        </p>
      </header>

      <section className="flex flex-col gap-5 rounded-xl bg-surface-container-low p-4 md:p-6">
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg bg-surface-container px-4 py-3.5">
          <span className="flex flex-col gap-0.5">
            <span className="font-body-md text-body-md font-medium text-on-surface">Can invite other admins</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Lets the admin who signs up with this link invite more admins themselves.
            </span>
          </span>
          <input
            type="checkbox"
            checked={allowInvite}
            onChange={(e) => setAllowInvite(e.target.checked)}
            className="mt-1 size-5 shrink-0 accent-primary"
          />
        </label>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-container p-3 text-on-error-container">
            <ErrorIcon size={18} className="mt-0.5 shrink-0" />
            <span className="font-body-sm text-body-sm">{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void generate()}
          disabled={status === "busy"}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 font-label-button text-label-button text-on-primary-fixed hover:opacity-90 disabled:opacity-60"
        >
          {status === "busy" ? (
            <>
              <Spinner height={18} width={18} /> Generating...
            </>
          ) : (
            <>
              <PersonAddIcon height={18} width={18} /> Generate Invite Link
            </>
          )}
        </button>

        {inviteUrl && (
          <div className="flex flex-col gap-2">
            <span className="font-label-meta text-label-meta text-on-surface-variant uppercase">Invite link</span>
            <div className="flex items-center gap-2 rounded-lg bg-surface-container px-3 py-2.5">
              <span className="min-w-0 flex-1 truncate font-code text-body-sm text-on-surface select-all">
                {inviteUrl}
              </span>
              <button
                type="button"
                onClick={() => void copy()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface-container-high px-3 py-1.5 font-label-button text-label-button text-on-surface hover:bg-surface-container-highest"
              >
                <ContentCopyIcon size={14} /> {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              This link works once. Share it directly with the person you're inviting.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

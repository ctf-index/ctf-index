"use client";

import { Spinner } from "../../icons";
import { useDashboard } from "@/hooks/useDashboard";
import { ActivityList } from "./ActivityList";
import { StatCard } from "./StatCard";

export function DashboardView() {
  const { state, retry } = useDashboard();
  const stats = state.status === "ready" ? state.data.stats : undefined;

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col gap-1 pt-6 pb-5 md:mb-8 md:gap-0 md:pt-0 md:pb-0">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-semibold tracking-tight text-on-surface md:mb-2 md:font-headline-lg md:text-headline-lg">
          Dashboard
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">Overview of CTF Index&apos;s current state.</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 md:mb-10 md:gap-4 lg:grid-cols-4">
        <StatCard href="/admin/review" label="Pending Review" value={stats?.pendingReview} />
        <StatCard href="/admin/published" label="Published" value={stats?.published} />
        <StatCard href="/admin/link-health" label="Dead Links" value={stats?.deadLinks} danger />
        <StatCard href="/admin/categories" label="Categories" value={stats?.categories} />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between pb-3 md:mb-1 md:pb-3">
          <h2 className="font-label-meta text-label-meta font-medium uppercase tracking-wider text-on-surface-variant">
            Recent Activity
          </h2>
        </div>

        {state.status === "loading" && (
          <div className="flex items-center justify-center gap-space-sm rounded-xl bg-surface-container-low py-space-xl text-on-surface-variant md:rounded-lg">
            <Spinner />
            <span className="font-body-md text-body-md">Loading...</span>
          </div>
        )}

        {state.status === "error" && (
          <div className="flex flex-col items-center gap-space-md rounded-xl bg-surface-container-low px-space-md py-space-xl text-center md:rounded-lg">
            <p className="font-body-sm text-body-sm text-on-surface-variant">{state.message}</p>
            <button
              type="button"
              onClick={retry}
              className="rounded-lg bg-surface-container-high px-space-md py-space-sm font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-bright"
            >
              Try again
            </button>
          </div>
        )}

        {state.status === "ready" && state.data.recentActivity.length === 0 && (
          <div className="rounded-xl bg-surface-container-low px-space-md py-space-xl text-center md:rounded-lg">
            <p className="font-body-sm text-body-sm text-on-surface-variant">No activity yet.</p>
          </div>
        )}

        {state.status === "ready" && state.data.recentActivity.length > 0 && (
          <ActivityList items={state.data.recentActivity} />
        )}
      </div>
    </div>
  );
}

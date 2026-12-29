"use client";

// src/app/s/[slug]/dashboard/_components/relative-time.tsx
//
// A "time since" label that updates on the client.
//
// The dashboard is a Server Component, but a relative timestamp depends on
// the current time — and reading the clock during a server render is an
// "unstable value" that Next.js refuses to prerender. So we render the
// absolute date on the server and swap in the relative label once the
// component has hydrated.
//
// The label is deliberately short and in English; the surrounding dashboard
// copy is translated.

import { useEffect, useState, useSyncExternalStore } from "react";

const FULL_DATE = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  hour12: true,
  timeZone: "UTC",
});

function formatFullDate(d: Date | string): string {
  return `${FULL_DATE.format(new Date(d))} UTC`;
}

function formatRelative(d: Date | string): string {
  const now = Date.now();
  const then = new Date(d).getTime();
  const diffSec = Math.round((now - then) / 1000);
  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.round(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.round(diffSec / 3600)}h ago`;
  if (diffSec < 86400 * 7) return `${Math.round(diffSec / 86400)}d ago`;
  return formatFullDate(d);
}

const emptySubscribe = () => () => {};

export function RelativeTime({ date }: { date: Date | string }) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // Recompute every minute so "2m ago" does not go stale on a long-lived tab.
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const label = hydrated ? formatRelative(date) : formatFullDate(date);

  return (
    <time dateTime={new Date(date).toISOString()} title={formatFullDate(date)}>
      {label}
    </time>
  );
}

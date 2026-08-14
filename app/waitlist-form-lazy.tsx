"use client";

import dynamic from "next/dynamic";

export const WaitlistFormLazy = dynamic(
  () => import("./waitlist-form").then((m) => m.WaitlistForm),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden="true" className="flex flex-col gap-3 sm:flex-row">
        <span className="h-12 flex-1 animate-pulse rounded-md bg-cool/50" />
        <span className="h-12 w-40 animate-pulse rounded-md bg-cool/50" />
      </div>
    ),
  },
);

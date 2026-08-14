"use client";

import dynamic from "next/dynamic";

export const NavUserLazy = dynamic(
  () => import("./nav-user").then((m) => m.NavUser),
  {
    ssr: false,
    loading: () => (
      <span
        aria-hidden="true"
        className="inline-block h-9 w-24 animate-pulse rounded-full bg-white/10"
      />
    ),
  },
);

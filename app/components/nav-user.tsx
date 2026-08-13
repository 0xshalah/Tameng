"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface SessionUser {
  name: string;
  avatarUrl: string | null;
}

export function NavUser() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      try {
        if (supabase) {
          const { data } = await supabase.auth.getUser();
          const u = data.user;
          if (u && !cancelled) {
            setUser({
              name:
                typeof u.user_metadata?.full_name === "string"
                  ? u.user_metadata.full_name
                  : (u.email ?? "Akun"),
              avatarUrl:
                typeof u.user_metadata?.avatar_url === "string"
                  ? u.user_metadata.avatar_url
                  : null,
            });
          }
        }
      } catch {
        // session belum siap — perlakukan seperti belum login
      } finally {
        if (!cancelled) setChecked(true);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!checked) {
    return (
      <span className="rounded-md bg-white/[0.08] px-4 py-2 text-sm font-medium uppercase tracking-[0.2px] text-white opacity-60">
        Masuk
      </span>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="rounded-md bg-white/[0.08] px-4 py-2 text-sm font-medium uppercase tracking-[0.2px] text-white transition-colors hover:bg-white/15"
      >
        Masuk
      </Link>
    );
  }

  return (
    <Link
      href="/account"
      className="flex items-center gap-2 rounded-full border border-hairline bg-white/[0.08] py-1 pl-1 pr-4 text-sm font-medium text-white transition-colors hover:bg-white/15"
    >
      {user.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatarUrl}
          alt=""
          width={28}
          height={28}
          referrerPolicy="no-referrer"
          className="h-7 w-7 rounded-full"
        />
      ) : (
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-viol-deep text-xs font-bold">
          {user.name.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="max-w-28 truncate">{user.name}</span>
    </Link>
  );
}

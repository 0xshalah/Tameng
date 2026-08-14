"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface MenuUser {
  name: string;
  email: string;
  avatarUrl: string | null;
}

export function UserMenu({
  variant = "light",
  compact = false,
  align = "left",
  loggedOut = "button",
  dropUp = false,
}: {
  variant?: "light" | "dark";
  compact?: boolean;
  align?: "left" | "right";
  loggedOut?: "button" | "hidden";
  dropUp?: boolean;
}) {
  const [user, setUser] = useState<MenuUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      try {
        if (!supabase) return;
        const {
          data: { user: u },
        } = await supabase.auth.getUser();
        if (cancelled) return;
        if (u) {
          setUser({
            name:
              typeof u.user_metadata?.full_name === "string"
                ? u.user_metadata.full_name
                : (u.email ?? "Akun"),
            email: u.email ?? "",
            avatarUrl:
              typeof u.user_metadata?.avatar_url === "string"
                ? u.user_metadata.avatar_url
                : null,
          });
        }
      } catch {
        // session belum siap — anggap belum login
      } finally {
        if (!cancelled) setChecked(true);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function doLogout() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    router.push("/");
    router.refresh();
  }

  if (!checked) {
    if (loggedOut === "hidden") return null;
    return (
      <span className="inline-block h-9 w-24 animate-pulse rounded-full bg-white/10" />
    );
  }

  if (!user) {
    if (loggedOut === "hidden") return null;
    if (variant === "dark") {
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
        href="/login"
        className="rounded-md bg-night px-4 py-2 text-center text-sm font-bold uppercase tracking-[0.2px] text-white transition-colors hover:bg-ink"
      >
        Masuk
      </Link>
    );
  }

  const buttonClass =
    variant === "dark"
      ? "border-hairline bg-white/[0.08] text-white hover:bg-white/15"
      : "border-cloud bg-white text-ink hover:bg-soft";

  return (
    <div className="relative" ref={rootRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 transition-colors ${buttonClass}`}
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
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-viol-deep text-xs font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </span>
        )}
        {!compact && <span className="max-w-28 truncate text-sm font-medium">{user.name}</span>}
        <span aria-hidden="true" className="font-mono text-xs opacity-60">
          ▾
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute z-50 w-60 rounded-xl border border-cloud bg-white p-1.5 shadow-[0_10px_30px_-10px_rgba(21,15,35,0.35)] ${
            dropUp ? "bottom-full mb-2" : "mt-2"
          } ${align === "right" ? "right-0" : "left-0"}`}
        >
          <div className="border-b border-cloud px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted-light">{user.email}</p>
          </div>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="mt-1 block rounded-md px-3 py-2 text-sm text-ink transition-colors hover:bg-soft"
          >
            Akun saya
          </Link>
          <Link
            href="/account/settings"
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2 text-sm text-ink transition-colors hover:bg-soft"
          >
            Pengaturan
          </Link>
          <div className="my-1 border-t border-cloud" />
          <button
            onClick={doLogout}
            className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-pink transition-colors hover:bg-soft"
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

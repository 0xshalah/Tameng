import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="#"
      aria-label="Tameng — beranda"
      className="flex items-center gap-2"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 1.75 21 5v6.3c0 5.65-3.8 10.2-9 12.05C6.8 21.5 3 16.95 3 11.3V5l9-3.25Z"
          fill="#c2ef4e"
        />
        <path
          d="m8.3 11.8 2.6 2.6 4.8-4.8"
          stroke="#150f23"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight text-white">
        TAMENG<span className="text-lime">.</span>
      </span>
    </Link>
  );
}

export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 150" className={className} aria-hidden="true">
      <path
        d="M22 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z"
        fill="#fa7faa"
      />
      <path
        d="M118 50 l2.5 6.5 6.5 2.5 -6.5 2.5 -2.5 6.5 -2.5 -6.5 -6.5 -2.5 6.5 -2.5 Z"
        fill="#c2ef4e"
      />
      <path
        d="M70 14 L112 30 V68 C112 99 94 121 70 132 C46 121 28 99 28 68 V30 Z"
        fill="#c2ef4e"
        stroke="#150f23"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle cx="56" cy="66" r="5.5" fill="#150f23" />
      <circle cx="84" cy="66" r="5.5" fill="#150f23" />
      <path
        d="M56 84 Q70 96 84 84"
        stroke="#150f23"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="46" cy="78" rx="6" ry="4" fill="#fa7faa" opacity="0.85" />
      <ellipse cx="94" cy="78" rx="6" ry="4" fill="#fa7faa" opacity="0.85" />
    </svg>
  );
}

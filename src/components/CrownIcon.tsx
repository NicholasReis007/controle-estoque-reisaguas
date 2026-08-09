export function CrownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 42" fill="none" className={className} aria-hidden="true">
      {/* corpo da coroa: pontas ligadas por curvas elegantes */}
      <path
        d="M7 31 L5 15 Q9.75 25 14.5 11 Q19.25 25 24 6 Q28.75 25 33.5 11 Q38.25 25 43 15 L41 31 Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* joias nas pontas */}
      <circle cx="5" cy="15" r="2.4" fill="currentColor" />
      <circle cx="14.5" cy="11" r="2.1" fill="currentColor" />
      <circle cx="24" cy="6" r="2.7" fill="currentColor" />
      <circle cx="33.5" cy="11" r="2.1" fill="currentColor" />
      <circle cx="43" cy="15" r="2.4" fill="currentColor" />
      {/* base ornamentada */}
      <rect x="5" y="30.5" width="38" height="6.5" rx="2.2" fill="currentColor" />
      <circle cx="14" cy="33.7" r="1" fill="var(--surface)" opacity="0.7" />
      <circle cx="24" cy="33.7" r="1" fill="var(--surface)" opacity="0.7" />
      <circle cx="34" cy="33.7" r="1" fill="var(--surface)" opacity="0.7" />
    </svg>
  )
}

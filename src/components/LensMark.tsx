/** A small lens: two arcs with the optical axis through them. Decorative. */
export function LensMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className={className}>
      <path d="M15 1.5C7 4 7 16 15 18.5C23 16 23 4 15 1.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1 10H29" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2.5" />
    </svg>
  );
}

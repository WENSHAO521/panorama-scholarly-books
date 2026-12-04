/** The standard feed icon: white waves on an orange rounded square. */
export default function RssIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="16" height="16" rx="3.5" fill="#f26522" />
      <circle cx="4.4" cy="11.6" r="1.5" fill="#fff" />
      <path d="M3 7.2a5.8 5.8 0 0 1 5.8 5.8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M3 3.6a9.4 9.4 0 0 1 9.4 9.4" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

import type { SocialAccount } from "@/data/social";

/** Brand marks drawn at the same size and corner radius as RssIcon. */
export default function SocialIcon({ id, size = 16 }: { id: SocialAccount["id"]; size?: number }) {
  if (id === "facebook") {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
        <rect width="16" height="16" rx="3.5" fill="#1877f2" />
        <path
          d="M10.9 16v-5.8h1.95l.3-2.27H10.9V6.48c0-.66.18-1.1 1.12-1.1h1.2V3.35a16 16 0 0 0-1.75-.09c-1.73 0-2.92 1.06-2.92 3v1.67H6.6v2.27h1.95V16Z"
          fill="#fff"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <rect width="16" height="16" rx="3.5" fill="#fff" />
      <path
        d="M10.53 3.5h1.66L8.56 7.65l4.27 5.65H9.49L6.87 9.87 3.87 13.3H2.21l3.88-4.44L2 3.5h3.42l2.37 3.13Zm-.58 8.8h.92L4.93 4.44h-.99Z"
        fill="#000"
      />
    </svg>
  );
}

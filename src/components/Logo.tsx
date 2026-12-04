interface LogoProps {
  variant?: "mark" | "full" | "nav";
  className?: string;
  height?: number;
}

export function LogoMark({ height = 40, className = "" }: { height?: number; className?: string }) {
  return (
    <svg
      width={Math.round(height * (180 / 220))}
      height={height}
      viewBox="100 80 180 220"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="100" y="80" width="120" height="160" fill="#1A1A1A" />
      <rect x="130" y="110" width="120" height="160" fill="#4A4A4A" opacity="0.8" />
      <rect x="160" y="140" width="120" height="160" fill="#8E8E8E" opacity="0.6" />
    </svg>
  );
}

export function LogoFull({ height = 120, className = "" }: { height?: number; className?: string }) {
  return (
    <svg
      width={Math.round(height * (200 / 300))}
      height={height}
      viewBox="100 80 200 300"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect x="100" y="80" width="120" height="160" fill="#1A1A1A" />
      <rect x="130" y="110" width="120" height="160" fill="#4A4A4A" opacity="0.8" />
      <rect x="160" y="140" width="120" height="160" fill="#8E8E8E" opacity="0.6" />
      <line x1="100" y1="310" x2="300" y2="310" stroke="#1A1A1A" strokeWidth="2" />
      <text
        x="200"
        y="340"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="22"
        fill="#1A1A1A"
        textAnchor="middle"
        letterSpacing="2"
      >
        PANORAMA
      </text>
      <text
        x="200"
        y="365"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="300"
        fontSize="13"
        fill="#4A4A4A"
        textAnchor="middle"
        letterSpacing="3"
      >
        SCHOLARLY BOOKS
      </text>
    </svg>
  );
}

export default function Logo({ variant = "nav", height = 40, className = "" }: LogoProps) {
  if (variant === "mark") return <LogoMark height={height} className={className} />;
  if (variant === "full") return <LogoFull height={height} className={className} />;
  return <LogoMark height={height} className={className} />;
}

/*
 * Horizontal lockup built from the official imprint logo
 * (public/brand/books-logo-light.svg, from research.panorama-sg.com):
 * the three stacked rectangles, PANORAMA in Helvetica black with wide
 * tracking, a hairline, and SCHOLARLY BOOKS in Helvetica light.
 * Colours are those of the light logo, inverted for a white header.
 */
const ZH_NAME: Record<string, [string, string]> = {
  "zh-Hant": ["全景學術集團", "學術圖書出版"],
  "zh-Hans": ["全景学术集团", "学术图书出版"],
};

export function LogoLockup({ size = "lg", locale }: { size?: "sm" | "lg"; locale?: string }) {
  const lg = size === "lg";
  // On Chinese pages the Chinese name of the group stands beside the
  // official English logo, so Chinese readers have a name to remember.
  const zh = locale ? ZH_NAME[locale] : undefined;
  return (
    <span className={`flex items-center ${lg ? "gap-4" : "gap-2.5"}`}>
      <svg
        width={lg ? 40 : 28}
        height={lg ? 49 : 34}
        viewBox="100 80 180 220"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="100" y="80" width="120" height="160" fill="#15171c" />
        <rect x="130" y="110" width="120" height="160" fill="#555555" opacity="0.8" />
        <rect x="160" y="140" width="120" height="160" fill="#888888" opacity="0.6" />
      </svg>
      <span className="flex flex-col" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
        <span
          className={`${lg ? "text-[1.5rem]" : "text-[1.0625rem]"} leading-none font-black text-ink uppercase`}
          style={{ letterSpacing: "0.08em" }}
        >
          Panorama
        </span>
        <span className={`block h-px bg-ink ${lg ? "my-1.5" : "my-1"}`} aria-hidden="true" />
        <span
          className={`${lg ? "text-[0.6875rem]" : "text-[0.5625rem]"} leading-none font-light text-ink-3 uppercase`}
          style={{ letterSpacing: "0.22em" }}
        >
          Scholarly Books
        </span>
      </span>
      {zh && (
        <span lang={locale} className={`max-[379px]:hidden flex flex-col justify-center border-l border-line-strong/60 font-serif text-ink ${lg ? "pl-4 ml-1 gap-1" : "pl-2.5 gap-0.5"}`}>
          <span className={`${lg ? "text-[1.0625rem] tracking-[0.12em]" : "text-[0.75rem] tracking-[0.04em]"} leading-none font-medium whitespace-nowrap`}>{zh[0]}</span>
          <span className={`${lg ? "text-[0.8125rem] tracking-[0.2em]" : "text-[0.625rem] tracking-[0.1em]"} leading-none text-ink-3 whitespace-nowrap`}>{zh[1]}</span>
        </span>
      )}
    </span>
  );
}

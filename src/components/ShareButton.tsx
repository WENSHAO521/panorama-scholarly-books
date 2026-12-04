"use client";

import { useState } from "react";
import { Check, ShareNetwork } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/lib/locale";

const copy = {
  en: { share: "Share or copy link", copied: "Link copied" },
  "zh-Hant": { share: "分享／複製連結", copied: "已複製連結" },
  "zh-Hans": { share: "分享／复制链接", copied: "已复制链接" },
} as const;

/** Uses the system share sheet where there is one (phones), else copies the page URL. */
export default function ShareButton({ locale, title }: { locale: Locale; title: string }) {
  const t = copy[locale];
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* dismissed share sheet or blocked clipboard: nothing to do */
    }
  };
  return (
    <button type="button" onClick={onClick} className="btn btn-secondary w-full justify-center">
      {copied ? <Check size={16} aria-hidden="true" /> : <ShareNetwork size={16} aria-hidden="true" />}
      <span aria-live="polite">{copied ? t.copied : t.share}</span>
    </button>
  );
}

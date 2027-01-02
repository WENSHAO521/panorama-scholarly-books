"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Check } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/lib/locale";

const KEY = "psb.submission.ready";
const EVENT = "psb-checklist";

const copy = {
  en: { hint: "Tick what you have ready. Your ticks are kept on this device only.", ready: (n: number, of: number) => `${n} of ${of} ready`, send: "Start the email with this list", attached: "Attached:", missing: "To follow:" },
  "zh-Hant": { hint: "可逐項勾選已備妥的材料，紀錄只保存在這部裝置上。", ready: (n: number, of: number) => `已備妥 ${n} 項，共 ${of} 項`, send: "按此清單撰寫電郵", attached: "隨附材料：", missing: "待補材料：" },
  "zh-Hans": { hint: "可逐项勾选已备妥的材料，记录只保存在这台设备上。", ready: (n: number, of: number) => `已备妥 ${n} 项，共 ${of} 项`, send: "按此清单撰写邮件", attached: "随附材料：", missing: "待补材料：" },
} as const;

// Used for this visit when the browser refuses storage.
let memory: string | null = null;
const read = () => {
  if (memory !== null) return memory;
  try { return window.localStorage.getItem(KEY) ?? ""; } catch { return ""; }
};
const write = (value: string) => {
  try { window.localStorage.setItem(KEY, value); } catch { memory = value; }
};
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** The required documents as a list an author can work through. */
export default function SubmissionChecklist({ items, locale }: { items: string[]; locale: Locale }) {
  const t = copy[locale];
  const stored = useSyncExternalStore(subscribe, read, () => "");
  const done = useMemo(() => new Set(stored.split(",").filter(Boolean).map(Number).filter((n) => n < items.length)), [stored, items.length]);

  const toggle = (i: number) => {
    const next = new Set(done);
    if (!next.delete(i)) next.add(i);
    write([...next].join(","));
    window.dispatchEvent(new Event(EVENT));
  };

  const pick = (ready: boolean) => items.filter((_, i) => done.has(i) === ready).map((x) => `- ${x}`).join("\n");
  const body = [done.size > 0 && `${t.attached}\n${pick(true)}`, done.size < items.length && `${t.missing}\n${pick(false)}`].filter(Boolean).join("\n\n");

  return (
    <div className="panel p-5 sm:p-8">
      <p className="meta">{t.hint}</p>
      <ul className="mt-4">
        {items.map((item, i) => (
          <li key={item}>
            <label className="group flex gap-4 py-3 cursor-pointer">
              <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="peer sr-only" />
              <span aria-hidden="true" className="mt-[0.15em] grid place-items-center size-6 shrink-0 rounded-full border border-line-strong bg-white text-white transition-[background-color,border-color,scale] duration-500 ease-[var(--ease-spring)] group-active:scale-90 peer-checked:bg-ink peer-checked:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                <Check size={13} weight="bold" />
              </span>
              <span className="min-w-0">{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 mt-5">
        <div className="flex-1 min-w-48 max-w-72">
          <p className="text-ui" aria-live="polite">{t.ready(done.size, items.length)}</p>
          <div className="h-1 mt-2 rounded-full bg-line overflow-hidden" aria-hidden="true">
            <div className="h-full rounded-full bg-ink origin-left transition-transform duration-700 ease-[var(--ease-quiet)]" style={{ transform: `scaleX(${done.size / items.length})` }} />
          </div>
        </div>
        <a href={`mailto:books@panorama-sg.com?subject=${encodeURIComponent("Book Proposal Submission")}&body=${encodeURIComponent(body)}`} className="btn btn-primary">{t.send}</a>
      </div>
    </div>
  );
}

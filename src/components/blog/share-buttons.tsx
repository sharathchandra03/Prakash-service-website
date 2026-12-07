"use client";
import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { track } from "@/lib/analytics";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const items = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, icon: <MessageCircle size={16} aria-hidden /> },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];
  const cls = "inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-bold text-ink">Share</span>
      {items.map((i) => (
        <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" className={cls} onClick={() => track("share", { method: i.label, content_type: "article" })}>{i.icon}{i.label}</a>
      ))}
      <button type="button" className={cls} onClick={async () => { await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
        {copied ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />}{copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

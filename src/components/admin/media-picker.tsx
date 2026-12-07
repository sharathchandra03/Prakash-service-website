"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { MediaLibrary, type MediaItem } from "./media-library";

export function MediaPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (m: MediaItem) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label="Choose media" className="m-auto w-[min(70rem,96vw)] rounded-2xl border-0 bg-white p-0 shadow-2xl backdrop:bg-black/40">
      {open && (
        <div className="admin !min-h-0 max-h-[90dvh] overflow-y-auto p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold text-ink">Choose from media library</h2><button onClick={onClose} aria-label="Close" className="a-btn !px-2.5"><X size={18} /></button></div>
          <p className="mb-3 text-sm text-muted">Select an image, then press “Use this file”. You can also upload a new one here.</p>
          <MediaLibrary picker onPick={(m) => { onPick(m); onClose(); }} canDelete={false} />
        </div>
      )}
    </dialog>
  );
}

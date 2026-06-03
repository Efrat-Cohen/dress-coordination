"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CommentFeed } from "@/components/dashboard/CommentFeed";
import { Lightbox } from "@/components/dashboard/Lightbox";
import { getGroupMembers } from "@/lib/groups";
import { subscribeDress } from "@/lib/dresses";
import { formatScore } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Dress, GroupMember } from "@/types";

interface DressModalProps {
  dress: Dress;
  onClose: () => void;
}

export function DressModal({ dress: initialDress, onClose }: DressModalProps) {
  const { user } = useAuth();
  const [dress, setDress] = useState<Dress>(initialDress);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const images = dress.imageUrls?.length ? dress.imageUrls : dress.imageUrl ? [dress.imageUrl] : [];

  // Keep the header (average score, voter count) live while the modal is open,
  // so it updates immediately when a rating/review is added.
  useEffect(() => {
    return subscribeDress(initialDress.groupId, initialDress.id, (d) => {
      if (d) setDress(d);
    });
  }, [initialDress.groupId, initialDress.id]);

  useEffect(() => {
    if (!user) return;
    getGroupMembers(initialDress.groupId).then(setMembers);
  }, [initialDress.groupId, user]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const cover = images[activeImage] || images[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="glass-strong animate-fade-up flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl shadow-glow md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gallery side */}
        <div className="relative flex flex-col bg-gradient-to-br from-rose-100 to-violet-100 md:w-1/2">
          <button
            onClick={onClose}
            className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-ink/60 shadow-soft backdrop-blur transition-colors hover:text-rose-600 md:hidden"
            aria-label="סגירה"
          >
            ✕
          </button>
          <div
            className="group relative aspect-[3/4] w-full cursor-zoom-in"
            onClick={() => setLightbox(true)}
            title="לחיצה להגדלה"
          >
            {cover && (
              <Image
                src={cover}
                alt={dress.description || "שמלה"}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 500px"
                priority
              />
            )}
            <span className="absolute bottom-3 left-3 rounded-full bg-ink/65 px-3 py-1 text-xs font-bold text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
              🔍 הגדלה
            </span>
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-3">
              {images.map((url, i) => (
                <button
                  key={url}
                  onClick={() => setActiveImage(i)}
                  className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    activeImage === i ? "border-rose-500" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={url} alt={`תמונה ${i + 1}`} fill className="object-cover" sizes="56px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details side */}
        <div className="scrollbar-slim flex w-full flex-col overflow-y-auto p-5 md:w-1/2">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="text-xl font-black">{dress.description || "שמלה"}</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 shadow-soft">
                  <span className="text-lg font-black leading-none text-gradient">
                    {dress.averageScore > 0 ? formatScore(dress.averageScore) : "—"}
                  </span>
                  <span className="text-sm text-amber-400">★</span>
                  <span className="text-[0.7rem] font-semibold text-ink/55">
                    {dress.voterCount} / {members.length || "?"}
                  </span>
                </span>
              </div>
              {dress.uploadedByName && (
                <p className="mt-1 text-xs text-ink/45">הועלה ע״י {dress.uploadedByName}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-full text-ink/40 transition-colors hover:bg-rose-100 hover:text-rose-600 md:grid"
              aria-label="סגירה"
            >
              ✕
            </button>
          </div>

          <CommentFeed groupId={dress.groupId} dressId={dress.id} />
        </div>
      </div>

      {lightbox && cover && (
        <Lightbox
          imageUrl={cover}
          alt={dress.description || "שמלה"}
          onClose={() => setLightbox(false)}
        />
      )}
    </div>
  );
}

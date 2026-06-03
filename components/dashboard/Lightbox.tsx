"use client";

import { useEffect } from "react";
import Image from "next/image";

interface LightboxProps {
  imageUrl: string;
  alt: string;
  onClose: () => void;
}

export function Lightbox({ imageUrl, alt, onClose }: LightboxProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  function close(e: React.MouseEvent) {
    e.stopPropagation();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90"
      onClick={close}
    >
      <button
        className="absolute left-4 top-4 rounded-full bg-white/20 px-4 py-2 font-bold text-white backdrop-blur transition-colors hover:bg-white/30"
        onClick={close}
      >
        ✕ סגור
      </button>
      <div className="relative h-[90vh] w-[90vw]" onClick={(e) => e.stopPropagation()}>
        <Image src={imageUrl} alt={alt} fill className="object-contain" priority />
      </div>
    </div>
  );
}

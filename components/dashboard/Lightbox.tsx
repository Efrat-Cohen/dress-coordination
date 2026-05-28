"use client";

import Image from "next/image";

interface LightboxProps {
  imageUrl: string;
  alt: string;
  onClose: () => void;
}

export function Lightbox({ imageUrl, alt, onClose }: LightboxProps) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90"
      onClick={onClose}
    >
      <button
        className="absolute left-4 top-4 rounded-full bg-white/20 px-4 py-2 text-white hover:bg-white/30"
        onClick={onClose}
      >
        ✕ סגור
      </button>
      <div className="relative h-[90vh] w-[90vw]" onClick={(e) => e.stopPropagation()}>
        <Image src={imageUrl} alt={alt} fill className="object-contain" priority />
      </div>
    </div>
  );
}

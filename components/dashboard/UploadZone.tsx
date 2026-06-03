"use client";

import { useCallback, useEffect, useState, type DragEvent } from "react";
import { compressImage, validateImageFile } from "@/lib/image-compress";
import { uploadDress } from "@/lib/dresses";
import { friendlyError } from "@/lib/utils";

interface UploadZoneProps {
  groupId: string;
  userId: string;
  userName: string;
  onUploaded?: () => void;
}

interface Picked {
  file: File;
  preview: string;
}

export function UploadZone({ groupId, userId, userName, onUploaded }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => picked.forEach((p) => URL.revokeObjectURL(p.preview));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = useCallback((files: FileList | File[]) => {
    setError("");
    const next: Picked[] = [];
    for (const file of Array.from(files)) {
      const validationError = validateImageFile(file);
      if (validationError) {
        setError(validationError);
        continue;
      }
      next.push({ file, preview: URL.createObjectURL(file) });
    }
    setPicked((prev) => [...prev, ...next]);
  }, []);

  function removeAt(index: number) {
    setPicked((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }

  async function handleSubmit() {
    if (picked.length === 0) {
      setError("יש לבחור לפחות תמונה אחת");
      return;
    }
    setUploading(true);
    setError("");
    setProgress("דוחס ומעלה תמונות...");
    try {
      const compressed = await Promise.all(picked.map((p) => compressImage(p.file)));
      await uploadDress(groupId, userId, userName, compressed, description.trim());
      setProgress("השמלה פורסמה להצבעה! 🎉");
      picked.forEach((p) => URL.revokeObjectURL(p.preview));
      setPicked([]);
      setDescription("");
      setTimeout(() => {
        setProgress("");
        onUploaded?.();
      }, 1200);
    } catch (err) {
      console.error("uploadDress failed", err);
      setError(friendlyError(err, "ההעלאה לא הצליחה. בדקי את החיבור ונסי שוב 🙏"));
      setProgress("");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="glass rounded-3xl p-5 shadow-soft">
      <h3 className="mb-1 text-lg font-black">הוסיפי מועמדת חדשה ✨</h3>
      <p className="mb-4 text-sm text-ink/55">
        אפשר להעלות כמה תמונות לאותה שמלה — תמונה אחת שווה אלף הודעות בוואטסאפ
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
          dragging
            ? "scale-[1.01] border-rose-400 bg-rose-50/80"
            : "border-rose-200 bg-white/60 hover:border-rose-300 hover:bg-white"
        }`}
      >
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-rose-100 to-violet-100 text-2xl shadow-soft">
          📸
        </div>
        <p className="font-bold">גררי תמונות לכאן</p>
        <p className="mb-4 text-xs text-ink/50">JPEG, PNG, WebP · עד 5MB לתמונה · דחיסה אוטומטית</p>
        <label className="inline-block cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
            disabled={uploading}
          />
          <span className="inline-flex min-h-[44px] items-center rounded-2xl bg-brand px-5 text-sm font-bold text-white shadow-glow transition-transform hover:-translate-y-0.5">
            בחירת תמונות
          </span>
        </label>
      </div>

      {picked.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {picked.map((p, i) => (
            <div key={p.preview} className="relative h-24 w-20 overflow-hidden rounded-xl border border-rose-100 shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt={`תצוגה ${i + 1}`} className="h-full w-full object-cover" />
              <button
                onClick={() => removeAt(i)}
                className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-ink/70 text-xs text-white backdrop-blur transition-colors hover:bg-red-500"
                aria-label="הסרת תמונה"
                type="button"
              >
                ✕
              </button>
              {i === 0 && (
                <span className="absolute bottom-0 inset-x-0 bg-ink/70 py-0.5 text-center text-[0.65rem] font-bold text-white">
                  ראשית
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <textarea
        className="mt-4 w-full rounded-2xl border border-rose-100 bg-white px-4 py-3 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
        rows={2}
        placeholder="שם / פרטי השמלה — מאיפה? כמה? למה כדאי..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={uploading}
      />

      <button
        onClick={handleSubmit}
        disabled={uploading || picked.length === 0}
        className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-brand px-5 text-sm font-bold text-white shadow-glow transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        type="button"
      >
        {uploading ? "מעלה..." : `פרסמי להצבעה 🗳️${picked.length > 1 ? ` (${picked.length} תמונות)` : ""}`}
      </button>

      {progress && <p className="mt-3 text-center text-sm font-semibold text-green-600">{progress}</p>}
      {error && <p className="mt-3 text-center text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}

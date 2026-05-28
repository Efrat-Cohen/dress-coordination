"use client";

import { useCallback, useState, type DragEvent } from "react";
import { compressImage, validateImageFile } from "@/lib/image-compress";
import { uploadDress } from "@/lib/dresses";

interface UploadZoneProps {
  groupId: string;
  userId: string;
  userName: string;
}

export function UploadZone({ groupId, userId, userName }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      setError("");
      setUploading(true);
      const fileArray = Array.from(files);
      let done = 0;

      for (const file of fileArray) {
        const validationError = validateImageFile(file);
        if (validationError) {
          setError(validationError);
          continue;
        }
        try {
          setProgress(`מעלה ${done + 1}/${fileArray.length}...`);
          const compressed = await compressImage(file);
          await uploadDress(groupId, userId, userName, compressed);
          done++;
        } catch (err) {
          setError(err instanceof Error ? err.message : "שגיאה בהעלאה");
        }
      }

      setProgress(done > 0 ? `הועלו ${done} תמונות בהצלחה` : "");
      setUploading(false);
      setTimeout(() => setProgress(""), 3000);
    },
    [groupId, userId, userName]
  );

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) {
      processFiles(e.dataTransfer.files);
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`mb-6 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        dragging
          ? "border-rose-500 bg-rose-50"
          : "border-rose-200 bg-white hover:border-rose-300"
      }`}
    >
      <p className="mb-2 text-gray-700">גררי תמונות לכאן או בחרי קבצים</p>
      <p className="mb-4 text-xs text-gray-500">JPEG, PNG, WebP · עד 5MB · דחיסה אוטומטית</p>
      <label className="inline-block cursor-pointer">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
          disabled={uploading}
        />
        <span className="inline-block rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50">
          {uploading ? "טוען..." : "בחירת קבצים"}
        </span>
      </label>
      {progress && <p className="mt-2 text-sm text-green-600">{progress}</p>}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}

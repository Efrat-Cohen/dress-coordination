import imageCompression from "browser-image-compression";

const MAX_SIZE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "רק קבצי JPEG, PNG או WebP נתמכים";
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return `גודל מקסימלי: ${MAX_SIZE_MB}MB`;
  }
  return null;
}

export async function compressImage(file: File): Promise<File> {
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1200,
    useWebWorker: true,
  });
}

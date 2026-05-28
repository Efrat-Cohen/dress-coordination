import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-bl from-rose-50 to-white p-8">
      <div className="max-w-lg text-center">
        <h1 className="mb-4 text-4xl font-bold text-rose-700">בחירת שמלה</h1>
        <p className="mb-8 text-lg text-gray-600">
          מקום אחד לכל ההצעות, הדירוגים והביקורות — במקום קבוצת וואטסאפ עמוסה
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/login">
            <Button>התחברות</Button>
          </Link>
          <Link href="/register">
            <Button variant="secondary">הרשמה</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

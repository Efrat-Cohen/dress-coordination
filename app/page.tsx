import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-5 sm:p-8">
      <div className="glass animate-fade-up w-full max-w-5xl overflow-hidden rounded-3xl shadow-soft">
        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
          {/* Right (content) */}
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-bold text-rose-700 shadow-soft">
              <span className="h-2 w-2 animate-pulse-ring rounded-full bg-rose-500" />
              כל המשפחה במקום אחד — בלי בלגן בוואטסאפ
            </span>

            <h1 className="mt-5 text-4xl font-black leading-[1.08] sm:text-5xl">
              התחילו לחפש את{" "}
              <span className="font-display italic text-rose-600">שמלת החלומות</span>
              <br />
              ותנו ל<span className="text-gradient">נבחרת</span> להחליט
            </h1>

            <p className="mt-4 max-w-md text-lg text-ink/60">
              מעלים הצעות, אוספים דירוגים וקוראים להצבעה המונית — עד שמוצאים את
              השמלה שכולן מסכימות עליה.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register">
                <Button className="px-7 text-base">יוצאות לדרך ✨</Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" className="px-7 text-base">
                  כבר יש לי חשבון
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-4 text-sm text-ink/55">
              <div className="flex">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="-mr-2.5 h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-rose-300 to-grape-400 shadow-soft"
                  />
                ))}
              </div>
              <span>מאות משפחות כבר בחרו שמלה ביחד · דירוג ממוצע 4.9</span>
            </div>
          </div>

          {/* Left (visual) */}
          <div className="relative min-h-[280px] overflow-hidden bg-brand-purple p-6">
            <div className="absolute right-8 top-10 w-44 -rotate-6 rounded-2xl bg-white/95 p-3 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.4)] backdrop-blur">
              <div className="flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-pink-200 text-4xl">
                👗
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-extrabold">קלאסית רומנטית</span>
                <span className="text-sm text-amber-500">★★★★★</span>
              </div>
            </div>
            <div className="absolute bottom-14 left-7 w-40 rotate-6 rounded-2xl bg-white/95 p-3 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.4)] backdrop-blur">
              <div className="flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-pink-200 text-4xl">
                💃
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-extrabold">נצנצים לערב</span>
                <span className="text-sm text-amber-500">★★★★☆</span>
              </div>
            </div>
            <div className="absolute bottom-7 right-9 rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-rose-700 shadow-soft">
              🗳️ 24 הצביעו היום
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

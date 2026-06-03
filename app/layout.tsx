import type { Metadata } from "next";
import { Heebo, Playfair_Display } from "next/font/google";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["500", "600"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "בחירת שמלה — תיאום משפחתי",
  description: "מקום אחד לכל ההצעות, הדירוגים והביקורות — עד שמוצאים את שמלת החלומות",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.variable} ${playfair.variable} font-heebo min-h-screen`}>
        <div className="bg-orbs" aria-hidden="true">
          <span className="orb orb-rose" />
          <span className="orb orb-grape" />
          <span className="orb orb-peach" />
        </div>
        <div className="relative z-[1]">
          <AuthProvider>{children}</AuthProvider>
        </div>
      </body>
    </html>
  );
}

# AGENTS.md

מסמך הנחיה לסוכני AI שעובדים על הפרויקט הזה. קרא אותו לפני ביצוע שינויים.

## סקירה כללית

**Dress Coordination** — אפליקציית ווב לתיאום שמלות זהות בקרב משפחה מורחבת לאירוע (למשל חתונה).
משתמשים מעלים הצעות שמלות, מדרגים בכוכבים, כותבים ביקורות ומגיבים — עד להחלטה קבוצתית.
ראה `docs/prd.md` למפרט המלא.

- **שפת ממשק:** עברית, פריסת RTL (`dir="rtl"`, `lang="he"`). כל הטקסט שמוצג למשתמש בעברית.
- **קהל יעד:** דסקטופ (Split Screen), עם דגרדציה בסיסית למובייל.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (strict)
- **Styling:** Tailwind CSS 3. גופנים: Heebo (עברית) ו-Playfair Display (כותרות)
- **Auth + DB:** Firebase Auth (Google OAuth + email/password) ו-Firestore
- **Storage:** Firebase Cloud Storage (העלאת תמונות)
- **Backend:** Next.js API Routes + Firebase Admin SDK (הזמנות, העלאות)
- **Email:** שכבת ספק מתחלפת ב-`lib/email` (Resend / SendGrid / console-fallback) לקישורי הזמנה

## פקודות

```bash
npm run dev     # שרת פיתוח על פורט 4010
npm run build   # build לפרודקשן
npm run start   # הרצת build
npm run lint    # ESLint (eslint-config-next)
```

## מבנה הפרויקט

```
app/                 # Next.js App Router (routes, layouts, API)
  api/               #   invitations/send, upload — API routes (Admin SDK)
  dashboard/         #   אזור מוגן (ראה middleware.ts)
  invite/[token]/    #   מימוש טוקן הזמנה
  login, register, forgot-password/
components/
  auth/              # טפסי התחברות/הרשמה
  dashboard/         # רוב ה-UI: קבוצות, שמלות, דירוג, תגובות
  providers/         # AuthProvider (context של Firebase auth)
  ui/                # רכיבי בסיס: Button, Input, StarRating
lib/
  firebase/          # client.ts (לקוח), admin.ts (Admin SDK), config.ts
  groups.ts, dresses.ts, invitations.ts, auth-helpers.ts, image-compress.ts
types/index.ts       # כל ה-types המשותפים + REACTION_LABELS
docs/prd.md          # מסמך דרישות מוצר
```

## קונבנציות קוד

- **Import alias:** `@/*` ממופה לשורש הפרויקט (ראה `tsconfig.json`). השתמש ב-`@/lib/...`, `@/components/...`, `@/types`.
- **Types:** הוסף/עדכן interfaces ב-`types/index.ts` במקום להגדיר מקומית. שמור על `strict` typing.
- **גישה ל-Firebase בצד לקוח:** תמיד דרך ה-getters העצלים — `getFirebaseDb()`, `getFirebaseAuth()`, `getFirebaseApp()` מ-`@/lib/firebase/client`. אל תאתחל את Firebase ישירות.
- **לוגיקת נתונים:** שמור גישות Firestore בתוך `lib/*.ts` (כמו `groups.ts`, `dresses.ts`), לא בתוך רכיבים.
- **Timestamps:** המר `Timestamp` של Firestore ל-`Date` בשכבת ה-lib (`(data.x as Timestamp)?.toDate() ?? new Date()`).
- **basePath:** האפליקציה רצה תחת `/dress-coordination` (ראה `lib/app-config.ts` ו-`next.config.ts`). לקישורים פנימיים שדורשים את ה-prefix השתמש ב-`appPath(...)`.
- **הודעות שגיאה/UI:** בעברית (למשל `throw new Error("רק מנהלת קבוצה יכולה למחוק קבוצה")`).

## כללי דומיין חשובים

- **תפקידים:** `admin` או `member`. רק admin שולח הזמנות; כל החברים מעלים/מדרגים/מגיבים.
- **דירוג:** ממוצע פשוט של 1–5 כוכבים, דירוג אחד למשתמש לכל שמלה (upsert). חובה לדרג לפני כתיבת ביקורת.
- **תגובות מהירות:** `thumbs_up`, `heart`, `wow`, `bought_it` ("קניתי") — אחת לכל סוג למשתמש (toggle). ראה `REACTION_LABELS`.
- **הזמנות:** טוקן חד-פעמי שתוקפו 7 ימים.
- **אינדקס קבוצות:** `users/{uid}.groupIds` הוא cache לביצועים (best-effort), לא מקור אמת. מקור האמת הוא תת-מסמך החברות תחת `groups/{id}/members/{uid}`.

## הערות

- משתני סביבה דרושים: `NEXT_PUBLIC_FIREBASE_*` (לקוח), פרטי Admin SDK (שרת), ו-SendGrid API key.
- אבטחה: חוקי Firestore/Storage אוכפים חברות בקבוצה. שמור על כך בכל שינוי לוגיקה.
- אחרי שינויים מהותיים, הרץ `npm run lint` ו-`npm run build` כדי לוודא שאין שגיאות.

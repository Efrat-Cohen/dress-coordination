# בחירת שמלה — אפליקציית תיאום משפחתי

אפליקציית Web לתיאום שמלות לאירוע משפחתי: העלאת הצעות, דירוג שקוף, ביקורות ותגובות.

## טכנולוגיות

- **Next.js 15** (App Router) + TypeScript + Tailwind
- **Firebase** — Auth, Firestore, Storage
- **SendGrid** — שליחת הזמנות במייל (אופציונלי)

## התקנה מהירה (~15 דקות)

### 1. תלויות

```bash
npm install
```

### 2. Firebase

1. צרי פרויקט ב-[Firebase Console](https://console.firebase.google.com)
2. הפעילי **Authentication**: Email/Password + Google
3. צרי **Firestore** ו-**Storage**
4. העתיקי את פרטי האפליקציה ל-`.env.local` (ראי `.env.local.example`)
5. לשליחת הזמנות: צרי Service Account → הורידי JSON → מלאי `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`

### 3. פריסת חוקי אבטחה

```bash
npm install -g firebase-tools
firebase login
firebase use <project-id>
firebase deploy --only firestore:rules,storage
```

### 4. SendGrid (אופציונלי)

מלאי `SENDGRID_API_KEY` ו-`SENDGRID_FROM_EMAIL`. בלי זה — קישורי הזמנה יודפסו בקונסול ובממשק.

### 5. הרצה

```bash
npm run dev
```

פתחי [http://localhost:3000/dress-coordination](http://localhost:3000/dress-coordination) (הנתיב `/` מפנה אוטומטית)

## זרימת בדיקה (Smoke Test)

1. **הרשמה** ב-`/dress-coordination/register` → התחברות אוטומטית
2. **יצירת קבוצה** מהסיידבר
3. **הזמנה** — "הזמן חברים" → הדבקת אימייל → קישור נוצר
4. **העלאה** — גרירת 3 תמונות לאזור ההעלאה
5. **דירוג** — בחירת שמלה → כוכבים במגירה
6. **שקיפות** — רשימת "מי הצביע" / "עדיין לא הצביע"
7. **ביקורת** — טקסט (דורש דירוג קודם)
8. **תגובה** — hover על ביקורת → 👍 / ❤️ / קניתי

## מבנה פרויקט

```
app/           — דפים (login, dashboard, invite)
components/    — UI, Sidebar, DressCard, DetailDrawer
lib/           — Firebase, groups, dresses, invitations
types/         — TypeScript types
firestore.rules / storage.rules
```

## משתני סביבה

ראי [`.env.local.example`](.env.local.example)

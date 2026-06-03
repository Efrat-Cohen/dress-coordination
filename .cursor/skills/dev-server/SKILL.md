---
name: dev-server
description: הפעלה תקינה של שרת הפיתוח של dress-coordination ללא צורך לחפש כל פעם פורט פנוי או פקודות. השתמש כשהמשתמש מבקש להעלות/להריץ/להפעיל מחדש את השרת, לדעת את הפורט או הקישור, או אחרי שינוי ב-.env.local.
---

# הפעלת שרת הפיתוח — dress-coordination

פרויקט Next.js עם `basePath: "/dress-coordination"`. הקישור לאפליקציה הוא תמיד
`http://localhost:<PORT>/dress-coordination/` — השורש `/` רק מפנה לשם.

## פורט קבוע
הפרויקט מוגדר לרוץ תמיד על **פורט 4010** (מוגדר ב-`package.json`: `next dev -p 4010`).
הקישור הקבוע: **http://localhost:4010/dress-coordination/**

## האם צריך להרים מחדש אחרי שינוי?
ברוב המקרים **לא** — ל-`next dev` יש Fast Refresh, ושינויים משתקפים מיד:

- קוד (קומפוננטות/דפים/TSX), CSS/Tailwind, לוגיקה → ✅ מתעדכן אוטומטית, בלי הרמה.
- `.env.local`, `next.config.ts`, התקנת חבילה חדשה → ❌ צריך הרמה מחדש.

## הרמת השרת: סקריפט אחד שעושה הכל
מנקה שרת ישן, מוודא שהפורט הקבוע פנוי, מעלה ברקע ומחזיר PID/פורט/URL מוכן:

```bash
bash /home/runner/dress-coordination/.cursor/skills/dev-server/scripts/start-server.sh
```

הפלט כולל שורת `URL:`. `HTTP: 200/307/308` = השרת פעיל.
(אם 4010 תפוס ע"י תהליך אחר, הסקריפט יטפס לפורט הבא ויודיע על כך.)

## בדיקת סטטוס

```bash
pgrep -af "next dev"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4010/dress-coordination/
```

## עצירה

```bash
pkill -f "next dev"
```

## fallback ידני (אם הסקריפט לא זמין)

```bash
cd /home/runner/dress-coordination
pkill -f "next dev"; sleep 1
nohup npm run dev > /tmp/dress-coordination-dev.log 2>&1 &   # רץ על 4010 לפי package.json
sleep 10 && grep -E "Ready|error|localhost" /tmp/dress-coordination-dev.log | head -5
```

## משתני סביבה
הקובץ `/home/runner/dress-coordination/.env.local` חייב להיות מלא לפני ההפעלה.
לאחר שינוי ב-`.env.local` יש **חובה** להפעיל מחדש את השרת (הרץ שוב את הסקריפט).

## קישור ציבורי (לא חובה)
```bash
npx --yes localtunnel --port 4010
```
ה-URL הציבורי דורש "Tunnel Password" שהוא ה-IP הציבורי: `curl -s https://loca.lt/mytunnelpassword`.

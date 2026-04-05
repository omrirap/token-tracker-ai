# token-tracker-ai

**נגמר לך תקציב הטוקנים ולא הבנת למה?**

כלי פשוט שמראה לך בדיוק כמה עולה כל פעולה בפרויקט הבינה המלאכותית שלך, איפה הולך הכסף, וכמה היית חוסך על מודל אחר.

---

## מה תקבל

- לוח בקרה שמתעדכן בזמן אמת
- פירוט עלות לפי כל שלב בתהליך שלך
- השוואה אוטומטית בין 6 מודלים פופולריים
- תובנות שמסבירות למה עלה כמה שעלה

---

## התחלה מהירה

### שלב 1 - הורד את הכלי

```bash
npm install token-tracker-ai
```

### שלב 2 - הפעל את לוח הבקרה

```bash
npx token-tracker-ai
```

פתח בדפדפן: **http://localhost:3001**

### שלב 3 - עטוף את הקריאות למודל בקוד שלך

**לפני:**
```javascript
const result = await callGemini(prompt);
```

**אחרי:**
```javascript
import { trackCall } from "token-tracker-ai";

const result = await trackCall("שם השלב", () => callGemini(prompt), "gemini-2.5-flash");
```

זהו. מעכשיו כל בקשה נרשמת ומופיעה בלוח הבקרה.

---

## מודלים נתמכים

| מודל | מחיר קלט | מחיר פלט |
|------|-----------|-----------|
| gemini-2.5-flash | $0.15 / מיליון | $0.60 / מיליון |
| gemini-1.5-pro | $1.25 / מיליון | $5.00 / מיליון |
| gpt-4o | $2.50 / מיליון | $10.00 / מיליון |
| gpt-4o-mini | $0.15 / מיליון | $0.60 / מיליון |
| claude-3-5-sonnet | $3.00 / מיליון | $15.00 / מיליון |
| claude-3-haiku | $0.25 / מיליון | $1.25 / מיליון |

---

## דוגמה מלאה

```javascript
import { trackCall } from "token-tracker-ai";

// קריאה לגמיני עם מעקב
const classification = await trackCall(
  "סיווג מוצר",
  () => callGemini(classifyPrompt, userInput),
  "gemini-2.5-flash"
);

// קריאה לאופן-אי עם מעקב
const report = await trackCall(
  "יצירת דוח",
  () => openai.chat.completions.create({ model: "gpt-4o", messages }),
  "gpt-4o"
);
```

---

## רישיון

MIT

const SERVER_URL = "http://localhost:3001";

const STEP_NAMES = {
  classifyProduct: "סיווג מוצר",
  checkExemption: "בדיקת פטור",
  generateRegistration: "יצירת רישום",
  generateForm206: "יצירת טופס 206",
};

const MODEL_PRICES = {
  "gemini-2.5-flash": { input: 0.15, output: 0.60 },
  "gemini-1.5-pro":   { input: 1.25, output: 5.00 },
  "gpt-4o":           { input: 2.50, output: 10.00 },
  "gpt-4o-mini":      { input: 0.15, output: 0.60 },
  "claude-3-5-sonnet":{ input: 3.00, output: 15.00 },
  "claude-3-haiku":   { input: 0.25, output: 1.25 },
};

/**
 * עטוף כל קריאה למודל בינה מלאכותית כדי לעקוב אחרי עלויות הטוקנים.
 *
 * @param {string} stepName - שם השלב (לדוגמה: "יצירת דוח", "ניתוח טקסט")
 * @param {Function} apiFn  - פונקציה שמבצעת את הקריאה למודל ומחזירה את התשובה
 * @param {string} model    - שם המודל (לדוגמה: "gemini-2.5-flash")
 * @returns התשובה המקורית מהמודל
 *
 * @example
 * const result = await trackCall("ניתוח חוזה", () => callGemini(...), "gemini-2.5-flash");
 */
export async function trackCall(stepName, apiFn, model = "gemini-2.5-flash") {
  const response = await apiFn();

  const usage = extractUsage(response);
  if (usage) {
    await sendLog(stepName, model, usage.inputTokens, usage.outputTokens);
  }

  return response;
}

function extractUsage(response) {
  // תמיכה בגמיני
  if (response?.usageMetadata) {
    return {
      inputTokens: response.usageMetadata.promptTokenCount ?? 0,
      outputTokens: response.usageMetadata.candidatesTokenCount ?? 0,
    };
  }

  // תמיכה באופן אי
  if (response?.usage) {
    return {
      inputTokens: response.usage.prompt_tokens ?? 0,
      outputTokens: response.usage.completion_tokens ?? 0,
    };
  }

  // תמיכה בקלוד
  if (response?.usage?.input_tokens !== undefined) {
    return {
      inputTokens: response.usage.input_tokens ?? 0,
      outputTokens: response.usage.output_tokens ?? 0,
    };
  }

  return null;
}

async function sendLog(stepName, model, inputTokens, outputTokens) {
  const prices = MODEL_PRICES[model] ?? { input: 0, output: 0 };
  const costUSD = (inputTokens / 1_000_000) * prices.input + (outputTokens / 1_000_000) * prices.output;

  const entry = {
    timestamp: new Date().toISOString(),
    step: stepName,
    stepName: STEP_NAMES[stepName] ?? stepName,
    model,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    costUSD: parseFloat(costUSD.toFixed(6)),
  };

  try {
    await fetch(`${SERVER_URL}/api/log`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
  } catch {
    console.warn("[token-tracker-ai] השרת לא פועל - הנתונים לא נשמרו. הרץ: npm start");
  }
}

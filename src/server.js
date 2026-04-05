import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "..", "token_logs.json");
const DASHBOARD_DIR = path.join(__dirname, "..", "dashboard");
const PORT = 3001;

const app = express();
app.use(cors());
app.use(express.json());

// הגשת לוח הבקרה
app.use(express.static(DASHBOARD_DIR));

function readLogs() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return [];
  }
}

function writeLogs(logs) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(logs, null, 2), "utf-8");
}

app.post("/api/log", (req, res) => {
  const entry = req.body;
  if (!entry || !entry.step) {
    return res.status(400).json({ error: "נתונים חסרים" });
  }
  const logs = readLogs();
  logs.push({ ...entry, id: Date.now() });
  writeLogs(logs);
  res.json({ ok: true });
});

app.get("/api/logs", (req, res) => {
  res.json(readLogs());
});

app.delete("/api/logs", (req, res) => {
  writeLogs([]);
  res.json({ ok: true });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(DASHBOARD_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════╗
║     token-tracker-ai פועל!          ║
╠══════════════════════════════════════╣
║  פתח לוח בקרה:                      ║
║  👉  http://localhost:${PORT}           ║
╚══════════════════════════════════════╝
  `);
});

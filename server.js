const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const APP_PIN = process.env.APP_PIN || process.env.OWNER_PIN || "";
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "storage.json");
const PUBLIC_DIR = path.join(__dirname, "public");

app.use(express.json({ limit: "2mb" }));

function normalizeRecord(record, type) {
  const base = {
    id: String(record.id || `${Date.now()}-${Math.random()}`),
    origin: String(record.origin || ""),
    lot: String(record.lot || ""),
    process: String(record.process || ""),
    weight: Number(record.weight || 0),
    updatedAt: record.updatedAt || new Date().toISOString()
  };
  if (type === "storage") return { ...base, sortedDate: String(record.sortedDate || "") };
  return { ...base, buyer: String(record.buyer || ""), city: String(record.city || "") };
}

function normalizeState(raw) {
  return {
    storage: Array.isArray(raw?.storage) ? raw.storage.map(item => normalizeRecord(item, "storage")) : [],
    dispatch: Array.isArray(raw?.dispatch) ? raw.dispatch.map(item => normalizeRecord(item, "dispatch")) : []
  };
}

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify({ storage: [], dispatch: [] }, null, 2));
  }
}

async function readState() {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return normalizeState(JSON.parse(raw || "{}"));
}

async function writeState(state) {
  await ensureDataFile();
  const normalized = normalizeState(state);
  await fs.writeFile(DATA_FILE, JSON.stringify(normalized, null, 2));
  return normalized;
}

function requirePin(req, res, next) {
  if (!APP_PIN) return next();
  const pin = req.get("x-app-pin") || "";
  if (pin !== APP_PIN) return res.status(401).json({ error: "PIN_REQUIRED" });
  next();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, pinEnabled: Boolean(APP_PIN) });
});

app.get("/api/state", requirePin, async (_req, res) => {
  try {
    res.json(await readState());
  } catch (error) {
    res.status(500).json({ error: "READ_FAILED" });
  }
});

app.put("/api/state", requirePin, async (req, res) => {
  try {
    res.json(await writeState(req.body));
  } catch (error) {
    res.status(400).json({ error: "SAVE_FAILED" });
  }
});

app.get("/api/backup", requirePin, async (_req, res) => {
  try {
    const state = await readState();
    res.setHeader("Content-Disposition", "attachment; filename=driva-storage-os-server-backup.json");
    res.json(state);
  } catch (error) {
    res.status(500).json({ error: "BACKUP_FAILED" });
  }
});

app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));
app.get("*", (_req, res) => res.sendFile(path.join(PUBLIC_DIR, "index.html")));

app.listen(PORT, () => {
  console.log(`Driva Storage OS running on port ${PORT}`);
  console.log(APP_PIN ? "PIN protection enabled." : "PIN protection disabled. Set APP_PIN or OWNER_PIN in your environment.");
});

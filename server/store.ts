import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.resolve(ROOT_DIR, "data");
const PHRASES_FILE = path.resolve(ROOT_DIR, "phrases.json");
const CHAT_LOGS_FILE = path.resolve(DATA_DIR, "chat_logs.json");
const TRAINING_FILE = path.resolve(DATA_DIR, "training_examples.json");

const MAX_PHRASES = 150;
const MAX_CHAT_LOGS = 500;
const MAX_TRAINING_EXAMPLES = 100;

export const DEFAULT_PHRASES = [
  "чи нээрээ юм өгөөд байна шүү",
  "гацаад байгаа юм уу даа",
  "арай арай",
  "сэргээд ирлээ",
  "чамаас юм авцан",
];

export interface ChatLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  sessionId: string;
  userMessage: string;
  botReply: string;
}

export interface TrainingExample {
  id: string;
  question: string;
  idealReply: string;
  createdAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// --- Phrases ---
export function loadLearnedPhrases(): string[] {
  if (!fs.existsSync(PHRASES_FILE)) {
    fs.writeFileSync(PHRASES_FILE, JSON.stringify(DEFAULT_PHRASES, null, 2), "utf-8");
    return [...DEFAULT_PHRASES];
  }
  const parsed = readJsonFile<unknown>(PHRASES_FILE, DEFAULT_PHRASES);
  if (!Array.isArray(parsed)) return [...DEFAULT_PHRASES];
  return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function addLearnedPhrase(phrase: string): string[] {
  const clean = phrase.trim().slice(0, 120);
  const phrases = loadLearnedPhrases();
  if (clean && !phrases.includes(clean)) {
    phrases.push(clean);
    const trimmed = phrases.slice(-MAX_PHRASES);
    fs.writeFileSync(PHRASES_FILE, JSON.stringify(trimmed, null, 2), "utf-8");
    return trimmed;
  }
  return phrases;
}

export function deleteLearnedPhrase(phrase: string): string[] {
  const target = phrase.trim();
  const next = loadLearnedPhrases().filter((p) => p !== target);
  fs.writeFileSync(PHRASES_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}

// --- Chat Logs ---
export function loadChatLogs(): ChatLogEntry[] {
  const parsed = readJsonFile<unknown>(CHAT_LOGS_FILE, []);
  return Array.isArray(parsed) ? (parsed as ChatLogEntry[]) : [];
}

export function appendChatLog(entry: Omit<ChatLogEntry, "id" | "timestamp">): ChatLogEntry {
  const logs = loadChatLogs();
  const newEntry: ChatLogEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    userId: entry.userId,
    userName: entry.userName || "Зочин",
    sessionId: entry.sessionId,
    userMessage: entry.userMessage.slice(0, 2000),
    botReply: entry.botReply.slice(0, 4000),
  };
  logs.unshift(newEntry);
  writeJsonFile(CHAT_LOGS_FILE, logs.slice(0, MAX_CHAT_LOGS));
  return newEntry;
}

export function clearChatLogs(): void {
  writeJsonFile(CHAT_LOGS_FILE, []);
}

// --- Training Examples (Q&A corrections) ---
export function loadTrainingExamples(): TrainingExample[] {
  const parsed = readJsonFile<unknown>(TRAINING_FILE, []);
  return Array.isArray(parsed) ? (parsed as TrainingExample[]) : [];
}

export function addTrainingExample(question: string, idealReply: string): TrainingExample[] {
  const q = question.trim().slice(0, 600);
  const a = idealReply.trim().slice(0, 1200);
  const examples = loadTrainingExamples();
  if (!q || !a) return examples;

  const existingIndex = examples.findIndex(
    (item) => item.question.toLowerCase() === q.toLowerCase()
  );
  const item: TrainingExample = {
    id: crypto.randomUUID(),
    question: q,
    idealReply: a,
    createdAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    examples.splice(existingIndex, 1);
  }
  examples.unshift(item);
  const trimmed = examples.slice(0, MAX_TRAINING_EXAMPLES);
  writeJsonFile(TRAINING_FILE, trimmed);
  return trimmed;
}

export function deleteTrainingExample(id: string): TrainingExample[] {
  const next = loadTrainingExamples().filter((item) => item.id !== id);
  writeJsonFile(TRAINING_FILE, next);
  return next;
}

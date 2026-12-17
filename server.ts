import crypto from "crypto";
import "dotenv/config";
import express, { type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getAdminHtml } from "./server/adminPage.ts";
import {
  clearChatSession,
  processBrainChat,
  type BrainRequestPayload,
  type ChatHistoryItem,
} from "./server/aiBrain.ts";
import {
  addLearnedPhrase,
  addTrainingExample,
  appendChatLog,
  clearChatLogs,
  deleteLearnedPhrase,
  deleteTrainingExample,
  loadChatLogs,
  loadLearnedPhrases,
  loadTrainingExamples,
} from "./server/store.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;
const MAX_MESSAGE_LENGTH = 8000;
const MAX_HISTORY_ITEMS = 30;
const MAX_HISTORY_CONTENT = 4000;

function parseHistory(raw: unknown): ChatHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const items: ChatHistoryItem[] = [];
  for (const entry of raw.slice(-MAX_HISTORY_ITEMS)) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    if (record.role !== "user" && record.role !== "assistant") continue;
    if (typeof record.content !== "string") continue;
    const content = record.content.trim().slice(0, MAX_HISTORY_CONTENT);
    if (!content) continue;
    items.push({ role: record.role, content });
  }
  return items;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (!configured) {
    res.status(503).json({
      error: "Render-ийн Environment Variables хэсэгт ADMIN_PASSWORD тохируулаагүй байна.",
    });
    return;
  }
  const provided = String(req.headers["x-admin-password"] || "").trim();
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ error: "Нууц үг буруу байна." });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      hasBuiltInBrain: Boolean(process.env.GEMINI_API_KEY || process.env.AI_BRAIN_WEBHOOK_URL),
    });
  });

  // Public phrases readout
  app.get("/api/phrases", (_req, res) => {
    const phrases = loadLearnedPhrases();
    res.json({ phrases, total: phrases.length });
  });

  app.post("/api/reset", (req, res) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const userId = typeof body.userId === "string" ? body.userId.trim() : "guest";
    const sessionId =
      typeof body.sessionId === "string"
        ? body.sessionId.trim()
        : typeof body.session_id === "string"
          ? body.session_id.trim()
          : "default";
    clearChatSession(userId, sessionId);
    res.json({ status: "ok", message: "Чат түүх цэвэрлэгдлээ." });
  });

  // Admin dashboard HTML
  app.get("/admin", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(getAdminHtml());
  });

  // Protected Admin APIs
  app.get("/api/admin/overview", requireAdmin, (_req, res) => {
    res.json({
      logs: loadChatLogs(),
      examples: loadTrainingExamples(),
      phrases: loadLearnedPhrases(),
    });
  });

  app.delete("/api/admin/logs", requireAdmin, (_req, res) => {
    clearChatLogs();
    res.json({ status: "ok" });
  });

  app.post("/api/admin/examples", requireAdmin, (req, res) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const idealReply = typeof body.idealReply === "string" ? body.idealReply.trim() : "";
    if (!question || !idealReply) {
      res.status(400).json({ error: "Асуулт ба хариулт хоёулаа шаардлагатай." });
      return;
    }
    const examples = addTrainingExample(question, idealReply);
    res.json({ status: "ok", examples });
  });

  app.delete("/api/admin/examples/:id", requireAdmin, (req, res) => {
    const examples = deleteTrainingExample(req.params.id);
    res.json({ status: "ok", examples });
  });

  app.post("/api/admin/phrases", requireAdmin, (req, res) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const phrase = typeof body.phrase === "string" ? body.phrase.trim() : "";
    if (!phrase) {
      res.status(400).json({ error: "Хэллэг хоосон байна." });
      return;
    }
    const phrases = addLearnedPhrase(phrase);
    res.json({ status: "ok", phrases });
  });

  app.delete("/api/admin/phrases", requireAdmin, (req, res) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const phrase = typeof body.phrase === "string" ? body.phrase.trim() : "";
    const phrases = deleteLearnedPhrase(phrase);
    res.json({ status: "ok", phrases });
  });

  app.get("/api/admin/backup", requireAdmin, (_req, res) => {
    res.json({
      exportedAt: new Date().toISOString(),
      phrases: loadLearnedPhrases(),
      trainingExamples: loadTrainingExamples(),
      chatLogs: loadChatLogs(),
    });
  });

  // Backwards-compatible /api/learn (now admin-protected)
  app.post("/api/learn", requireAdmin, (req, res) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const phrase = typeof body.phrase === "string" ? body.phrase.trim() : "";
    if (!phrase) {
      res.status(400).json({ error: "Хэллэг хоосон байна." });
      return;
    }
    const phrases = addLearnedPhrase(phrase);
    res.json({ status: "ok", total_phrases: phrases.length });
  });

  // Main chat endpoint (with automatic chat logging)
  app.post("/api/chat", async (req, res) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;

    const message =
      typeof body.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : "";
    if (!message) {
      res.status(400).json({ error: "Мессеж хоосон байна." });
      return;
    }

    const rawUserId = typeof body.userId === "string" ? body.userId.trim() : "";
    if (!SAFE_ID_PATTERN.test(rawUserId)) {
      res.status(400).json({ error: "Хэрэглэгчийн профайл шаардлагатай." });
      return;
    }

    const rawSessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    const sessionId = SAFE_ID_PATTERN.test(rawSessionId) ? rawSessionId : "default";
    const userName = typeof body.userName === "string" ? body.userName.trim().slice(0, 40) : "";

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const sendEvent = (event: string, data: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };

    const payload: BrainRequestPayload = {
      userId: rawUserId,
      userName,
      sessionId,
      message,
      history: parseHistory(body.history),
    };

    let fullReply = "";

    await processBrainChat(payload, {
      onDelta: (delta) => {
        fullReply += delta;
        sendEvent("delta", { text: delta });
      },
      onDone: (meta) => {
        if (fullReply.trim()) {
          try {
            appendChatLog({
              userId: rawUserId,
              userName,
              sessionId,
              userMessage: message,
              botReply: fullReply.trim(),
            });
          } catch {
            // Do not break chat response if log write fails
          }
        }
        sendEvent("done", meta ?? {});
        res.end();
      },
      onError: (errorMessage, code) => {
        sendEvent("error", { message: errorMessage, code });
        res.end();
      },
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("/{*path}", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mochi Chat server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

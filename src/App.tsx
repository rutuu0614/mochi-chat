import {
  Check,
  ChevronDown,
  ChevronLeft,
  Copy,
  Globe,
  PanelLeftClose,
  RefreshCw,
  Search,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChatComposer } from "./components/ChatComposer.tsx";
import { InitialAvatar } from "./components/InitialAvatar.tsx";
import { LaughingEmoji3D } from "./components/LaughingEmoji3D.tsx";
import { MascotAvatar } from "./components/MascotAvatar.tsx";
import { MessageContent } from "./components/MessageContent.tsx";
import { ProfileGate } from "./components/ProfileGate.tsx";
import { ProfileMenu } from "./components/ProfileMenu.tsx";
import {
  DEFAULT_PREFERENCES,
  UI_COPY,
  type AppPreferences,
  type ChatMessage,
  type Conversation,
  type DeliveryStatus,
  type UserProfile,
} from "./types/chat.ts";

const STORAGE_PROFILES_KEY = "mochi_chat_profiles_v1";
const STORAGE_ACTIVE_PROFILE_KEY = "mochi_chat_active_profile_v1";
const STORAGE_PREFS_KEY = "mochi_chat_prefs_v3";
const TAPBACK_OPTIONS = ["😂", "💀", "❤️", "🔥"];

function getConversationsKey(profileId: string): string {
  return `mochi_chat_conversations_v3_${profileId}`;
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function deriveChatTitle(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "Chat";
  return clean.length > 30 ? `${clean.slice(0, 30)}…` : clean;
}

function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item): UserProfile | null => {
        const id = typeof item.id === "string" ? item.id.trim() : "";
        const name =
          typeof item.name === "string" ? item.name.replace(/\s+/g, " ").trim().slice(0, 30) : "";
        const createdAt = typeof item.createdAt === "number" ? item.createdAt : Date.now();
        if (!id || !name) return null;
        return { id, name, createdAt };
      })
      .filter((p): p is UserProfile => p !== null)
      .slice(0, 20);
  } catch {
    return [];
  }
}

function saveProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles.slice(0, 20)));
  } catch {
    // ignore storage quota errors
  }
}

function loadConversationsForProfile(profileId: string): Conversation[] {
  try {
    const raw = localStorage.getItem(getConversationsKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((conv): conv is Conversation => Boolean(conv && typeof conv === "object" && conv.id))
      .map((conv) => ({
        id: String(conv.id),
        title: typeof conv.title === "string" ? conv.title : "Chat",
        createdAt: typeof conv.createdAt === "number" ? conv.createdAt : Date.now(),
        updatedAt: typeof conv.updatedAt === "number" ? conv.updatedAt : Date.now(),
        messages: (Array.isArray(conv.messages) ? conv.messages : [])
          .filter(
            (m): m is ChatMessage =>
              Boolean(
                m &&
                  typeof m === "object" &&
                  (m.role === "user" || m.role === "assistant") &&
                  typeof m.content === "string" &&
                  m.content.trim().length > 0
              )
          )
          .map((m) => ({
            id: String(m.id),
            role: m.role,
            content: m.content,
            createdAt: typeof m.createdAt === "number" ? m.createdAt : Date.now(),
            reaction: typeof m.reaction === "string" ? m.reaction : undefined,
            status:
              m.role === "user"
                ? m.status === "sending"
                  ? "delivered"
                  : m.status
                : undefined,
            isError: Boolean(m.isError),
          })),
      }));
  } catch {
    return [];
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<AppPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AppPreferences>;
        return {
          ...DEFAULT_PREFERENCES,
          language: parsed.language === "en" ? "en" : "mn",
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PREFERENCES;
  });

  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());

  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_ACTIVE_PROFILE_KEY);
      if (!savedId) return null;
      const existing = loadProfiles();
      return existing.some((p) => p.id === savedId) ? savedId : null;
    } catch {
      return null;
    }
  });

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    activeProfileId ? loadConversationsForProfile(activeProfileId) : []
  );

  const [activeChatId, setActiveChatId] = useState<string | null>(() => {
    if (!activeProfileId) return null;
    const loaded = loadConversationsForProfile(activeProfileId);
    return loaded.length > 0 ? loaded[0].id : null;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const loadedProfileIdRef = useRef<string | null>(activeProfileId);
  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const copy = UI_COPY[prefs.language];

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? null,
    [profiles, activeProfileId]
  );

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeChatId) ?? null,
    [conversations, activeChatId]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, searchQuery]);

  // Permanently lock dark theme
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  // Save conversations strictly under the currently loaded profile's key
  useEffect(() => {
    if (!activeProfileId || loadedProfileIdRef.current !== activeProfileId) return;
    try {
      const sanitized = conversations.slice(0, 40).map((conv) => ({
        ...conv,
        messages: conv.messages.filter(
          (m) => m.role === "user" || m.content.trim().length > 0
        ),
      }));
      localStorage.setItem(getConversationsKey(activeProfileId), JSON.stringify(sanitized));
    } catch {
      // ignore storage quota errors
    }
  }, [conversations, activeProfileId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, isStreaming]);

  const toggleLanguage = () => {
    setPrefs((s) => ({
      ...s,
      language: s.language === "mn" ? "en" : "mn",
    }));
  };

  const enterProfile = (profile: UserProfile) => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);

    const nextConvs = loadConversationsForProfile(profile.id);
    loadedProfileIdRef.current = profile.id;
    try {
      localStorage.setItem(STORAGE_ACTIVE_PROFILE_KEY, profile.id);
    } catch {
      // ignore
    }
    setActiveProfileId(profile.id);
    setConversations(nextConvs);
    setActiveChatId(nextConvs.length > 0 ? nextConvs[0].id : null);
    setSearchQuery("");
    setProfileMenuOpen(false);
    setMobileSidebarOpen(false);
    setShowScrollBottom(false);
  };

  const handleEnterByName = (rawName: string) => {
    const cleanName = rawName.replace(/\s+/g, " ").trim().slice(0, 30);
    if (!cleanName) return;
    const existing = profiles.find(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      if (existing.name !== cleanName) {
        const updated: UserProfile = { ...existing, name: cleanName };
        setProfiles((prev) => prev.map((p) => (p.id === existing.id ? updated : p)));
        enterProfile(updated);
      } else {
        enterProfile(existing);
      }
      return;
    }
    const newProfile: UserProfile = {
      id: createId("usr"),
      name: cleanName,
      createdAt: Date.now(),
    };
    setProfiles((prev) => [newProfile, ...prev]);
    enterProfile(newProfile);
  };

  const handleLogout = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);

    loadedProfileIdRef.current = null;
    try {
      localStorage.removeItem(STORAGE_ACTIVE_PROFILE_KEY);
    } catch {
      // ignore
    }
    setActiveProfileId(null);
    setConversations([]);
    setActiveChatId(null);
    setSearchQuery("");
    setProfileMenuOpen(false);
    setMobileSidebarOpen(false);
    setShowScrollBottom(false);
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 180);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNewChat = () => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
      setIsStreaming(false);
    }
    setActiveChatId(null);
    setMobileSidebarOpen(false);
  };

  const handleDeleteChat = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
    }
  };

  const handleCopyMessage = async (msgId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(msgId);
      setTimeout(() => setCopiedMessageId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleToggleReaction = (chatId: string, msgId: string, emoji: string) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== chatId) return conv;
        return {
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === msgId
              ? { ...m, reaction: m.reaction === emoji ? undefined : emoji }
              : m
          ),
        };
      })
    );
  };

  const updateUserMsgStatus = (
    requestProfileId: string,
    chatId: string,
    userMsgId: string,
    status: DeliveryStatus
  ) => {
    if (loadedProfileIdRef.current !== requestProfileId) return;
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === chatId
          ? {
              ...conv,
              messages: conv.messages.map((m) =>
                m.id === userMsgId ? { ...m, status } : m
              ),
            }
          : conv
      )
    );
  };

  const streamReply = async (
    profile: UserProfile,
    chatId: string,
    userMsgId: string,
    userText: string,
    historyForRequest: { role: "user" | "assistant"; content: string }[]
  ) => {
    const requestProfileId = profile.id;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      updateUserMsgStatus(requestProfileId, chatId, userMsgId, "failed");
      return;
    }

    const assistantMsgId = createId("msg");
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      createdAt: Date.now(),
    };

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === chatId
          ? {
              ...conv,
              updatedAt: Date.now(),
              messages: [
                ...conv.messages.filter(
                  (m) => m.role === "user" || m.content.trim().length > 0
                ),
                placeholderAssistant,
              ],
            }
          : conv
      )
    );

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsStreaming(true);

    let receivedAnyDelta = false;
    let streamFailed = false;

    const appendDelta = (delta: string) => {
      if (loadedProfileIdRef.current !== requestProfileId) return;
      if (!receivedAnyDelta) {
        receivedAnyDelta = true;
        updateUserMsgStatus(requestProfileId, chatId, userMsgId, "delivered");
      }
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== chatId) return conv;
          return {
            ...conv,
            updatedAt: Date.now(),
            messages: conv.messages.map((m) =>
              m.id === assistantMsgId ? { ...m, content: m.content + delta } : m
            ),
          };
        })
      );
    };

    const cleanupEmptyAndFail = (markFailed: boolean) => {
      if (markFailed) streamFailed = true;
      if (loadedProfileIdRef.current !== requestProfileId) return;
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== chatId) return conv;
          return {
            ...conv,
            messages: conv.messages
              .filter((m) => !(m.id === assistantMsgId && m.content.trim() === ""))
              .map((m) =>
                markFailed && m.id === userMsgId ? { ...m, status: "failed" } : m
              ),
          };
        })
      );
    };

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          userId: profile.id,
          userName: profile.name,
          sessionId: chatId,
          message: userText,
          history: historyForRequest,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let currentEvent = "message";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (loadedProfileIdRef.current !== requestProfileId) {
          controller.abort();
          return;
        }
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trimEnd();
          if (!line) {
            currentEvent = "message";
            continue;
          }
          if (line.startsWith("event:")) {
            currentEvent = line.slice(6).trim();
            continue;
          }
          if (line.startsWith("data:")) {
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;
            try {
              const parsed = JSON.parse(payloadStr) as Record<string, unknown>;
              if (currentEvent === "delta" && typeof parsed.text === "string") {
                appendDelta(parsed.text);
              } else if (currentEvent === "error") {
                cleanupEmptyAndFail(true);
              }
            } catch {
              // ignore partial JSON chunk
            }
          }
        }
      }

      if (!streamFailed && loadedProfileIdRef.current === requestProfileId) {
        if (receivedAnyDelta) {
          updateUserMsgStatus(requestProfileId, chatId, userMsgId, "seen");
        } else {
          cleanupEmptyAndFail(true);
        }
      }
    } catch (err: unknown) {
      if (loadedProfileIdRef.current !== requestProfileId) return;
      if (err instanceof DOMException && err.name === "AbortError") {
        cleanupEmptyAndFail(false);
        updateUserMsgStatus(requestProfileId, chatId, userMsgId, "delivered");
      } else {
        cleanupEmptyAndFail(true);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!activeProfile) return;
    const cleanText = text.trim();
    if (!cleanText) return;

    const now = Date.now();
    const userMsgId = createId("msg");
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: cleanText,
      createdAt: now,
      status: "sending",
    };

    let targetChatId = activeChatId;
    let historyForRequest: { role: "user" | "assistant"; content: string }[] = [];

    if (!targetChatId) {
      targetChatId = createId("chat");
      const newConversation: Conversation = {
        id: targetChatId,
        title: deriveChatTitle(cleanText),
        messages: [userMessage],
        createdAt: now,
        updatedAt: now,
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveChatId(targetChatId);
    } else {
      const existing = conversations.find((c) => c.id === targetChatId);
      historyForRequest = (existing?.messages ?? [])
        .filter((m) => !m.isError && m.status !== "failed" && m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content }));

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetChatId
            ? {
                ...c,
                updatedAt: now,
                messages: [
                  ...c.messages.filter(
                    (m) => m.role === "user" || m.content.trim().length > 0
                  ),
                  userMessage,
                ],
              }
            : c
        )
      );
    }

    await streamReply(activeProfile, targetChatId, userMsgId, cleanText, historyForRequest);
  };

  const handleRetryFailedMessage = async (chatId: string, failedMsg: ChatMessage) => {
    if (!activeProfile || isStreaming) return;
    const conv = conversations.find((c) => c.id === chatId);
    if (!conv) return;

    const idx = conv.messages.findIndex((m) => m.id === failedMsg.id);
    if (idx === -1) return;

    const historyForRequest = conv.messages
      .slice(0, idx)
      .filter((m) => !m.isError && m.status !== "failed" && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    updateUserMsgStatus(activeProfile.id, chatId, failedMsg.id, "sending");
    await streamReply(activeProfile, chatId, failedMsg.id, failedMsg.content, historyForRequest);
  };

  const handleRegenerate = async () => {
    if (!activeProfile || !activeConversation || isStreaming) return;
    const msgs = activeConversation.messages;
    if (msgs.length === 0) return;

    const lastUserIdx = [...msgs].reverse().findIndex((m) => m.role === "user");
    if (lastUserIdx === -1) return;
    const actualUserIdx = msgs.length - 1 - lastUserIdx;
    const targetUserMsg = msgs[actualUserIdx];
    const trimmedMsgs = msgs.slice(0, actualUserIdx + 1).map((m) =>
      m.id === targetUserMsg.id ? { ...m, status: "sending" as DeliveryStatus } : m
    );

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, messages: trimmedMsgs, updatedAt: Date.now() }
          : c
      )
    );

    const historyForRequest = trimmedMsgs
      .slice(0, -1)
      .filter((m) => !m.isError && m.status !== "failed" && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    await streamReply(
      activeProfile,
      activeConversation.id,
      targetUserMsg.id,
      targetUserMsg.content,
      historyForRequest
    );
  };

  const latestUserMsgId = useMemo(() => {
    if (!activeConversation) return null;
    for (let i = activeConversation.messages.length - 1; i >= 0; i--) {
      if (activeConversation.messages[i].role === "user") {
        return activeConversation.messages[i].id;
      }
    }
    return null;
  }, [activeConversation]);

  if (!activeProfile) {
    return <ProfileGate language={prefs.language} onEnter={handleEnterByName} />;
  }

  const renderSidebar = (variant: "desktop" | "mobile") => {
    return (
      <div className="flex h-full flex-col">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
          <h2 className="font-display text-xl font-extrabold tracking-tight text-white">
            {copy.chatsTitle}
          </h2>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleNewChat}
              title={copy.newChat}
              aria-label={copy.newChat}
              className="cute-btn flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full text-[#4EA8FF] hover:bg-white/10"
            >
              <SquarePen className="h-[18px] w-[18px]" />
            </button>

            {variant === "desktop" ? (
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen(false)}
                aria-label="Hide sidebar"
                className="cute-btn flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <PanelLeftClose className="h-[18px] w-[18px]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close sidebar"
                className="cute-btn flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            )}
          </div>
        </div>

        {/* Search Input (no nested backdrop-blur inside glass-panel) */}
        <div className="px-4 pb-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.07] px-3 py-2 transition-colors focus-within:border-[#4EA8FF]/60">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-[16px] text-slate-100 placeholder-slate-400 focus:outline-none sm:text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="cute-btn text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation Threads (scoped to activeProfile) */}
        <div className="cute-scroll flex-1 space-y-1.5 overflow-y-auto px-3 pb-4">
          {filteredConversations.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-slate-400">
              {conversations.length === 0 ? copy.noChats : copy.noSearchMatches}
            </p>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = conv.id === activeChatId;
              const lastMsg = conv.messages[conv.messages.length - 1];
              const snippet = lastMsg?.content ?? "";

              return (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-2.5 rounded-2xl px-2.5 py-2.5 transition-all duration-200 ${
                    isActive
                      ? "glass-card border shadow-sm"
                      : "border border-transparent hover:translate-x-0.5 hover:bg-white/7"
                  }`}
                >
                  <MascotAvatar avatarId={prefs.avatarId} size="sm" alt={prefs.botName} />
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChatId(conv.id);
                      setMobileSidebarOpen(false);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[13px] font-semibold text-white">
                        {conv.title}
                      </p>
                      <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                        {formatTime(conv.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-400">{snippet}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteChat(conv.id)}
                    title={copy.deleteChat}
                    aria-label={copy.deleteChat}
                    className="cute-btn flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-full text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-rose-500/15 hover:text-rose-400 focus-visible:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Language Switch */}
        <div className="border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language"
            className="cute-btn flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/[0.06] px-3 text-xs font-semibold whitespace-nowrap text-slate-200 hover:bg-white/12"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{prefs.language.toUpperCase()}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex h-dvh w-full items-center justify-center overflow-hidden p-0 lg:p-4">

      {/* Multi-Plane Spatial Liquid Glass Workspace */}
      <div className="relative z-10 flex h-full w-full max-w-[1440px] gap-0 lg:gap-3.5">
        {/* Desktop Floating Glass Chats Plane */}
        {desktopSidebarOpen && (
          <aside className="glass-panel hidden h-full w-[292px] shrink-0 overflow-hidden rounded-[30px] border lg:block">
            {renderSidebar("desktop")}
          </aside>
        )}

        {/* Mobile Glass Sidebar Drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/55 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 h-full w-[290px] max-w-[85vw] overflow-hidden border-r border-white/15 bg-[#131826]/94 backdrop-blur-md">
              {renderSidebar("mobile")}
            </aside>
          </div>
        )}

        {/* Active Chat Spatial Glass Stage */}
        <div className="glass-panel relative flex min-w-0 flex-1 flex-col overflow-hidden border-0 lg:rounded-[30px] lg:border">
          {/* Sleek Floating Top Header */}
          <header className="z-20 grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 bg-white/[0.04] px-3 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 sm:px-5">
            <div className="flex items-center justify-start">
              {!desktopSidebarOpen && (
                <button
                  type="button"
                  onClick={() => setDesktopSidebarOpen(true)}
                  className="cute-btn hidden min-h-[40px] shrink-0 items-center gap-0.5 rounded-full pr-3 pl-1.5 text-sm font-medium whitespace-nowrap text-[#4EA8FF] hover:bg-white/10 lg:inline-flex"
                >
                  <ChevronLeft className="h-5 w-5 shrink-0" />
                  <span>{copy.chatsTitle}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="cute-btn inline-flex min-h-[40px] shrink-0 items-center gap-0.5 rounded-full pr-2.5 pl-1 text-sm font-medium whitespace-nowrap text-[#4EA8FF] hover:bg-white/10 lg:hidden"
              >
                <ChevronLeft className="h-5 w-5 shrink-0" />
                <span>{copy.chatsTitle}</span>
              </button>
            </div>

            {/* Center: 3D Tactile Mongolian Mochi Profile + Name */}
            <div className="flex flex-col items-center px-2 py-0.5">
              <MascotAvatar
                avatarId={prefs.avatarId}
                size="md"
                alt={prefs.botName}
                interactive3D
              />
              <span className="mt-1 font-display text-[13px] font-bold leading-tight text-white">
                {prefs.botName}
              </span>
            </div>

            {/* Right: New Chat (only when sidebar hidden) + Clickable User Profile */}
            <div className="flex items-center justify-end gap-1.5">
              {!desktopSidebarOpen ? (
                <button
                  type="button"
                  onClick={handleNewChat}
                  title={copy.newChat}
                  aria-label={copy.newChat}
                  className="cute-btn flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full text-[#4EA8FF] hover:bg-white/10"
                >
                  <SquarePen className="h-[18px] w-[18px]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNewChat}
                  title={copy.newChat}
                  aria-label={copy.newChat}
                  className="cute-btn flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full text-[#4EA8FF] hover:bg-white/10 lg:hidden"
                >
                  <SquarePen className="h-[18px] w-[18px]" />
                </button>
              )}

              <div className="relative">
                <button
                  type="button"
                  data-profile-trigger="true"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-label={activeProfile.name}
                  aria-expanded={profileMenuOpen}
                  title={activeProfile.name}
                  className="cute-btn glass-card inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border p-1 hover:border-white/25 hover:bg-white/14 min-[420px]:pr-2.5"
                >
                  <InitialAvatar name={activeProfile.name} size="sm" />
                  <span className="hidden max-w-[68px] truncate text-xs font-semibold text-white min-[420px]:inline sm:max-w-[120px]">
                    {activeProfile.name}
                  </span>
                  <ChevronDown
                    className={`hidden h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 min-[420px]:block ${
                      profileMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileMenuOpen && (
                  <ProfileMenu
                    language={prefs.language}
                    onClose={() => setProfileMenuOpen(false)}
                    onLogout={handleLogout}
                  />
                )}
              </div>
            </div>
          </header>

          {/* Scrollable Messages Stream */}
          <main
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="cute-scroll relative flex-1 overflow-y-auto px-4 py-5 sm:px-8"
          >
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center text-center">
                <MascotAvatar
                  avatarId={prefs.avatarId}
                  size="xl"
                  alt={prefs.botName}
                  interactive3D
                  className="mb-4"
                />
                <div className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[15px] font-medium text-slate-200">
                  <span>
                    <span className="font-bold text-white">{activeProfile.name}</span>,{" "}
                    {copy.emptyPrompt}
                  </span>
                  <LaughingEmoji3D className="h-11 w-11" />
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl pb-4">
                <div className="mb-5 text-center text-[11px] font-medium text-slate-400 tabular-nums">
                  {formatTime(activeConversation.createdAt)}
                </div>

                {activeConversation.messages.map((msg, idx) => {
                  const isUser = msg.role === "user";
                  const isLastAssistant =
                    !isUser && idx === activeConversation.messages.length - 1;
                  const showTypingDots =
                    !isUser && isLastAssistant && isStreaming && msg.content.length === 0;

                  if (!isUser && !showTypingDots && msg.content.trim().length === 0) {
                    return null;
                  }

                  const prevMsg = idx > 0 ? activeConversation.messages[idx - 1] : null;
                  const nextMsg =
                    idx < activeConversation.messages.length - 1
                      ? activeConversation.messages[idx + 1]
                      : null;

                  const isFirstInGroup = !prevMsg || prevMsg.role !== msg.role;
                  const isLastInGroup = !nextMsg || nextMsg.role !== msg.role;

                  const isFailed = isUser && msg.status === "failed";
                  const showDeliveryLabel =
                    isUser && (isFailed || msg.id === latestUserMsgId);

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${
                        isUser
                          ? "animate-msg-right justify-end"
                          : "animate-msg-left justify-start"
                      } ${isFirstInGroup ? "mt-4" : "mt-1.5"}`}
                    >
                      {!isUser && (
                        <div className="flex w-9 shrink-0 items-end">
                          {isLastInGroup && (
                            <MascotAvatar
                              avatarId={prefs.avatarId}
                              size="sm"
                              alt={prefs.botName}
                            />
                          )}
                        </div>
                      )}

                      <div
                        className={`group relative flex min-w-0 max-w-[84%] flex-col sm:max-w-[74%] ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div className="flex min-w-0 max-w-full items-center gap-2">
                          {isFailed && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRetryFailedMessage(activeConversation.id, msg)
                              }
                              title={copy.retry}
                              aria-label={copy.notDelivered}
                              className="cute-btn flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF3B30] text-xs font-extrabold text-white shadow-md shadow-[#FF3B30]/40"
                            >
                              !
                            </button>
                          )}

                          <div className="relative min-w-0 max-w-full">
                            {msg.reaction && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleReaction(
                                    activeConversation.id,
                                    msg.id,
                                    msg.reaction!
                                  )
                                }
                                className={`animate-tapback cute-btn glass-card absolute -top-3 z-10 flex h-7 min-w-7 items-center justify-center rounded-full border px-1.5 text-xs shadow-sm ${
                                  isUser ? "-left-2" : "-right-2"
                                }`}
                              >
                                {msg.reaction}
                              </button>
                            )}

                            <div
                              className={`relative px-4 py-2.5 transition-transform duration-200 hover:scale-[1.01] ${
                                isUser
                                  ? `sms-bubble-out text-white ${
                                      isFailed ? "opacity-80" : ""
                                    } ${
                                      isLastInGroup
                                        ? "rounded-[22px] rounded-br-[6px]"
                                        : "rounded-[22px]"
                                    }`
                                  : `sms-bubble-in text-[#F4F7FC] ${
                                      isLastInGroup
                                        ? "rounded-[22px] rounded-bl-[6px]"
                                        : "rounded-[22px]"
                                    }`
                              }`}
                            >
                              {showTypingDots ? (
                                <div className="flex items-center gap-1.5 px-1 py-1.5">
                                  <span
                                    className="animate-mochi-dot h-2 w-2 rounded-full bg-slate-300"
                                    style={{ animationDelay: "0ms" }}
                                  />
                                  <span
                                    className="animate-mochi-dot h-2 w-2 rounded-full bg-slate-300"
                                    style={{ animationDelay: "160ms" }}
                                  />
                                  <span
                                    className="animate-mochi-dot h-2 w-2 rounded-full bg-slate-300"
                                    style={{ animationDelay: "320ms" }}
                                  />
                                </div>
                              ) : (
                                <MessageContent content={msg.content} isUser={isUser} />
                              )}
                            </div>
                          </div>
                        </div>

                        {showDeliveryLabel &&
                          (isFailed ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleRetryFailedMessage(activeConversation.id, msg)
                              }
                              className="cute-btn mt-1 pr-1 text-[11px] font-semibold text-[#FF453A] hover:underline"
                            >
                              {copy.notDelivered}
                            </button>
                          ) : (
                            <span className="mt-1 pr-1 text-[11px] font-medium text-slate-400">
                              {msg.status === "sending"
                                ? copy.sending
                                : msg.status === "seen"
                                  ? copy.seen
                                  : copy.delivered}
                            </span>
                          ))}

                        {!showTypingDots && !isUser && msg.content && (
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-1 text-[11px] text-slate-400 opacity-100 transition-all duration-150 sm:translate-y-0.5 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                            <span className="tabular-nums">{formatTime(msg.createdAt)}</span>
                            <span aria-hidden="true">·</span>

                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.content)}
                              className="cute-btn inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 hover:bg-white/10 hover:text-white"
                            >
                              {copiedMessageId === msg.id ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>
                                {copiedMessageId === msg.id ? copy.copied : copy.copy}
                              </span>
                            </button>

                            {TAPBACK_OPTIONS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() =>
                                  handleToggleReaction(
                                    activeConversation.id,
                                    msg.id,
                                    emoji
                                  )
                                }
                                className="cute-btn rounded-lg px-1 py-0.5 text-xs hover:bg-white/10"
                              >
                                {emoji}
                              </button>
                            ))}

                            {isLastAssistant && !isStreaming && (
                              <button
                                type="button"
                                onClick={handleRegenerate}
                                className="cute-btn inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 hover:bg-white/10 hover:text-white"
                              >
                                <RefreshCw className="h-3 w-3" />
                                <span>{copy.regenerate}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Floating Scroll-to-Bottom Glass Pill */}
            {showScrollBottom && (
              <div className="sticky bottom-3 z-20 flex justify-center">
                <button
                  type="button"
                  onClick={scrollToBottom}
                  aria-label="Scroll to latest"
                  className="cute-btn glass-card flex h-9 w-9 items-center justify-center rounded-full border text-slate-200 shadow-lg"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            )}
          </main>

          {/* Floating Modern Spatial Glass Composer Dock */}
          <footer className="shrink-0 px-3 pt-1.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <ChatComposer
              language={prefs.language}
              placeholder={copy.placeholder}
              isStreaming={isStreaming}
              onSend={handleSendMessage}
              onStop={() => {
                abortControllerRef.current?.abort();
                setIsStreaming(false);
              }}
            />
          </footer>
        </div>
      </div>
    </div>
  );
}

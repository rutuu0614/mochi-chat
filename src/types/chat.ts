export type CompanionAvatarId = "mochi";

export type AppLanguage = "mn" | "en";

export type DeliveryStatus = "sending" | "delivered" | "seen" | "failed";

export interface UserProfile {
  id: string;
  name: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  reaction?: string;
  status?: DeliveryStatus;
  isError?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface AppPreferences {
  botName: string;
  avatarId: CompanionAvatarId;
  language: AppLanguage;
}

export const MASCOT_ASSETS: Record<
  CompanionAvatarId,
  { src: string; label: string }
> = {
  mochi: {
    src: "/src/assets/images/cute_mongol_mochi_1797434741228.jpg",
    label: "Mochi",
  },
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  botName: "Mochi",
  avatarId: "mochi",
  language: "mn",
};

export const UI_COPY = {
  mn: {
    newChat: "New Chat",
    chatsTitle: "Chats",
    searchPlaceholder: "Search...",
    noChats: "No chats yet",
    noSearchMatches: "No matches found",
    emptyPrompt: "за зовлонгоо тоочоод байгаарай",
    placeholder: "Message Mochi...",
    send: "Send",
    stop: "Stop",
    sending: "Sending...",
    delivered: "Delivered",
    seen: "Seen",
    notDelivered: "Not Delivered · Retry",
    copy: "Copy",
    copied: "Copied",
    retry: "Retry",
    regenerate: "Regenerate",
    deleteChat: "Delete",
    funnyEmojisTitle: "Хөгжилтэй эможи",
    addEmojiAria: "Хөгжилтэй эможи сонгох",
    gateTitle: "Би бол Mochi, харин чи?",
    namePlaceholder: "Нэрээ бичээрэй...",
    gateCta: "Let's start",
    logoutFunny: "Би зайлаад өгий 🏃‍♂️",
  },
  en: {
    newChat: "New Chat",
    chatsTitle: "Chats",
    searchPlaceholder: "Search...",
    noChats: "No chats yet",
    noSearchMatches: "No matches found",
    emptyPrompt: "what's on your mind?",
    placeholder: "Message Mochi...",
    send: "Send",
    stop: "Stop",
    sending: "Sending...",
    delivered: "Delivered",
    seen: "Seen",
    notDelivered: "Not Delivered · Retry",
    copy: "Copy",
    copied: "Copied",
    retry: "Retry",
    regenerate: "Regenerate",
    deleteChat: "Delete",
    funnyEmojisTitle: "Funny Emojis",
    addEmojiAria: "Pick a funny emoji",
    gateTitle: "I'm Mochi, and you?",
    namePlaceholder: "Enter your name...",
    gateCta: "Let's start",
    logoutFunny: "Би зайлаад өгий 🏃‍♂️",
  },
} as const;

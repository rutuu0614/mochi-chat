import { ArrowUp, Laugh, Square } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { UI_COPY, type AppLanguage } from "../types/chat.ts";

interface ChatComposerProps {
  language: AppLanguage;
  placeholder: string;
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}

interface EmojiCategory {
  id: string;
  icon: string;
  labelMn: string;
  labelEn: string;
  wide?: boolean;
  items: string[];
}

const FUNNY_EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: "laugh",
    icon: "😂",
    labelMn: "Инээд",
    labelEn: "Laugh",
    items: [
      "😂", "🤣", "😆", "😹", "💀", "☠️",
      "😭", "🤪", "😜", "😝", "🤭", "😁",
      "😅", "🤡", "🥸", "🤓", "🤑", "🤠",
      "🥳", "😏", "🥹", "🫡", "😄", "😺",
    ],
  },
  {
    id: "chaos",
    icon: "🫠",
    labelMn: "Шок",
    labelEn: "Chaos",
    items: [
      "🫠", "😬", "🫣", "😱", "🤯", "😳",
      "🥴", "😵‍💫", "🤨", "🧐", "😒", "🙄",
      "😤", "😮‍💨", "🫥", "😑", "🫢", "🤔",
      "🤢", "🤮", "🤧", "🥵", "🥶", "😵",
    ],
  },
  {
    id: "sass",
    icon: "🐸",
    labelMn: "Тролл",
    labelEn: "Sassy",
    items: [
      "😎", "💅", "😈", "👿", "👹", "💩",
      "👻", "👽", "👾", "🤖", "🐸", "🙈",
      "🙉", "🙊", "🐒", "🦆", "🦝", "🦩",
      "🦖", "🧠", "👀", "👁️", "👄", "🐍",
    ],
  },
  {
    id: "vibes",
    icon: "🔥",
    labelMn: "Вайб",
    labelEn: "Vibes",
    items: [
      "🔥", "💯", "⚡", "💥", "✨", "🎉",
      "🍿", "☕", "🍵", "🍕", "🥟", "🌶️",
      "🚩", "🏆", "🎭", "👏", "🙌", "🤝",
      "🙏", "🤌", "🫶", "✌️", "🤙", "👍",
    ],
  },
  {
    id: "kaomoji",
    icon: "ಠ_ಠ",
    labelMn: "Хөөрхөн",
    labelEn: "Faces",
    wide: true,
    items: [
      "¯\\_(ツ)_/¯",
      "(ノಠ益ಠ)ノ彡┻━┻",
      "┬─┬ノ( º _ ºノ)",
      "( ͡° ͜ʖ ͡°)",
      "(⊙_⊙;)",
      "(☞ﾟヮﾟ)☞",
      "(づ￣ ³￣)づ",
      "(≧▽≦)",
      "乁( •_• )ㄏ",
      "(¬‿¬)",
      "ಥ_ಥ",
      "(;´д｀)ゞ",
    ],
  },
];

export function ChatComposer({
  language,
  placeholder,
  isStreaming,
  onSend,
  onStop,
}: ChatComposerProps) {
  const copy = UI_COPY[language];
  const [text, setText] = useState("");
  const [showTray, setShowTray] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(FUNNY_EMOJI_CATEGORIES[0].id);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);

  const activeCategory =
    FUNNY_EMOJI_CATEGORIES.find((c) => c.id === activeCategoryId) ??
    FUNNY_EMOJI_CATEGORIES[0];

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [text]);

  useEffect(() => {
    if (!showTray) return;
    const handleOutside = (e: MouseEvent) => {
      if (trayRef.current && !trayRef.current.contains(e.target as Node)) {
        setShowTray(false);
      }
    };
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setShowTray(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [showTray]);

  const handleSubmit = () => {
    if (isStreaming) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
    setShowTray(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const insertEmoji = (emoji: string, isWide?: boolean) => {
    const el = textareaRef.current;
    const snippet = isWide ? ` ${emoji} ` : emoji;
    if (!el) {
      setText((prev) => `${prev}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + snippet + text.slice(end);
    setText(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const canSend = text.trim().length > 0;

  return (
    <div ref={trayRef} className="relative mx-auto w-full max-w-3xl">
      {/* Categorized Funny Emoji Glass Picker */}
      {showTray && (
        <div
          role="dialog"
          aria-label={copy.funnyEmojisTitle}
          className="animate-msg-left absolute bottom-full left-0 z-30 mb-3 w-[calc(100vw-1.5rem)] max-w-[360px] overflow-hidden rounded-3xl border border-white/16 bg-[#151b2d]/95 p-3 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.82)] backdrop-blur-md"
        >
          {/* Category Tabs */}
          <div className="mb-2.5 flex items-center gap-1 border-b border-white/10 pb-2">
            {FUNNY_EMOJI_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  title={language === "mn" ? cat.labelMn : cat.labelEn}
                  className={`cute-btn flex min-h-[34px] flex-1 items-center justify-center rounded-2xl px-1.5 text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#0A84FF]/25 text-white ring-1 ring-[#4EA8FF]/50"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <span className={cat.wide ? "text-[11px] font-bold" : "text-base"}>
                    {cat.icon}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mb-2 px-1 text-[11px] font-semibold tracking-wide text-slate-400">
            {language === "mn" ? activeCategory.labelMn : activeCategory.labelEn}
          </p>

          {/* Emoji Grid */}
          {activeCategory.wide ? (
            <div className="cute-scroll flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-0.5">
              {activeCategory.items.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => insertEmoji(item, true)}
                  className="cute-btn rounded-2xl border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:border-white/25 hover:bg-white/18"
                >
                  {item}
                </button>
              ))}
            </div>
          ) : (
            <div className="cute-scroll grid max-h-48 grid-cols-6 gap-1 overflow-y-auto pr-0.5">
              {activeCategory.items.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => insertEmoji(emoji)}
                  className="cute-btn flex h-11 items-center justify-center rounded-2xl text-2xl transition-transform hover:scale-125 hover:bg-white/12 active:scale-90"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floating Spatial Glass Composer (Text + Funny Emojis Only) */}
      <div className="flex items-end gap-2.5">
        <button
          type="button"
          onClick={() => setShowTray((prev) => !prev)}
          aria-label={copy.addEmojiAria}
          title={copy.funnyEmojisTitle}
          className={`cute-btn glass-card flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
            showTray
              ? "border-[#4EA8FF]/60 bg-[#0A84FF]/20 text-[#6BB8FF]"
              : "text-slate-200 hover:bg-white/15"
          }`}
        >
          <Laugh className="h-5 w-5" />
        </button>

        <div className="glass-card flex flex-1 items-end gap-1.5 rounded-[26px] border px-3.5 py-1.5 transition-all duration-200 focus-within:border-[#4EA8FF]/70 focus-within:shadow-[0_12px_32px_-10px_rgba(10,132,255,0.28)]">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="cute-scroll max-h-36 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-[16px] leading-snug text-[#F4F7FC] placeholder-slate-400/75 focus:outline-none sm:text-[15px]"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={copy.stop}
              className="cute-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-sm"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSend}
              aria-label={copy.send}
              className={`cute-btn group flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                canSend
                  ? "bg-gradient-to-b from-[#34A0FF] to-[#0077F5] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_6px_14px_-4px_rgba(10,132,255,0.5)]"
                  : "cursor-not-allowed bg-white/10 text-slate-500"
              }`}
            >
              <ArrowUp className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

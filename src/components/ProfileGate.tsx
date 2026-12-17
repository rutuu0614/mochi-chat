import { useState, type FormEvent } from "react";
import { UI_COPY, type AppLanguage } from "../types/chat.ts";
import { MascotAvatar } from "./MascotAvatar.tsx";

interface ProfileGateProps {
  language: AppLanguage;
  onEnter: (name: string) => void;
}

export function ProfileGate({ language, onEnter }: ProfileGateProps) {
  const copy = UI_COPY[language];
  const [name, setName] = useState("");

  const trimmedName = name.replace(/\s+/g, " ").trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmedName) return;
    onEnter(trimmedName.slice(0, 30));
  };

  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-y-auto px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">

      {/* Minimal Frosted Glass Entry Card */}
      <div className="glass-panel animate-msg-left relative z-10 w-full max-w-sm rounded-[32px] border p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <MascotAvatar avatarId="mochi" size="xl" alt="Mochi" interactive3D className="mb-5" />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
            {copy.gateTitle}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            autoComplete="nickname"
            placeholder={copy.namePlaceholder}
            className="w-full rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3 text-center text-[16px] font-medium text-white placeholder-slate-400 transition-colors focus:border-[#4EA8FF]/70 focus:bg-white/[0.1] focus:outline-none sm:text-sm"
          />

          <button
            type="submit"
            disabled={!trimmedName}
            className={`cute-btn mt-3.5 inline-flex min-h-[48px] w-full items-center justify-center rounded-2xl px-4 text-sm font-bold whitespace-nowrap transition-all ${
              trimmedName
                ? "sms-bubble-out text-white"
                : "cursor-not-allowed bg-white/10 text-slate-400"
            }`}
          >
            {copy.gateCta}
          </button>
        </form>
      </div>
    </div>
  );
}

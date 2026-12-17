import { LogOut } from "lucide-react";
import { useEffect, useRef } from "react";
import { UI_COPY, type AppLanguage } from "../types/chat.ts";

interface ProfileMenuProps {
  language: AppLanguage;
  onClose: () => void;
  onLogout: () => void;
}

export function ProfileMenu({
  language,
  onClose,
  onLogout,
}: ProfileMenuProps) {
  const copy = UI_COPY[language];
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        !target?.closest("[data-profile-trigger='true']")
      ) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      role="menu"
      className="animate-msg-right absolute top-full right-0 z-40 mt-2 min-w-[196px] rounded-2xl border border-white/16 bg-[#151b2d]/95 p-1.5 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.85)] backdrop-blur-md"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          onLogout();
        }}
        className="cute-btn flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-rose-500/12 px-3.5 text-xs font-bold whitespace-nowrap text-rose-300 hover:bg-rose-500/22 hover:text-rose-200"
      >
        <LogOut className="h-3.5 w-3.5 shrink-0" />
        <span>{copy.logoutFunny}</span>
      </button>
    </div>
  );
}

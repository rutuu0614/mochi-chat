import { useState } from "react";
import { MASCOT_ASSETS, type CompanionAvatarId } from "../types/chat.ts";

interface MascotAvatarProps {
  avatarId: CompanionAvatarId;
  size?: "sm" | "md" | "lg" | "xl";
  alt?: string;
  className?: string;
  interactive3D?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<MascotAvatarProps["size"]>, string> = {
  sm: "w-9 h-9 rounded-full",
  md: "w-11 h-11 rounded-full",
  lg: "w-16 h-16 rounded-full",
  xl: "w-24 h-24 rounded-full",
};

export function MascotAvatar({
  avatarId,
  size = "md",
  alt = "Mochi",
  className = "",
  interactive3D = false,
}: MascotAvatarProps) {
  const [failed, setFailed] = useState(false);
  const [boops, setBoops] = useState<number[]>([]);
  const asset = MASCOT_ASSETS[avatarId] ?? MASCOT_ASSETS.mochi;

  const triggerBoop = () => {
    if (!interactive3D) return;
    const id = Date.now() + Math.random();
    setBoops((prev) => [...prev.slice(-3), id]);
    setTimeout(() => {
      setBoops((prev) => prev.filter((item) => item !== id));
    }, 850);
  };

  return (
    <div
      onClick={triggerBoop}
      className={`relative shrink-0 overflow-visible ${SIZE_CLASSES[size]} ${
        interactive3D ? "cursor-pointer select-none [perspective:800px]" : ""
      } ${className}`}
    >
      {boops.map((id) => (
        <span
          key={id}
          aria-hidden="true"
          className="animate-boop-heart pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 text-sm"
        >
          ❤️
        </span>
      ))}

      <div
        className={`h-full w-full overflow-hidden rounded-full border-2 border-white/85 bg-[#FAF2E8] shadow-[inset_0_2px_3px_rgba(255,255,255,0.9),0_8px_20px_-6px_rgba(24,38,68,0.22)] transition-transform duration-300 ease-out dark:border-white/25 dark:bg-white/10 ${
          interactive3D
            ? "animate-float-3d hover:scale-105 active:scale-95"
            : ""
        }`}
      >
        {!failed ? (
          <img
            src={asset.src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#FFF0E8] text-base font-bold text-[#D94F3D] dark:bg-[#2E2220]">
            M
          </div>
        )}
      </div>
    </div>
  );
}

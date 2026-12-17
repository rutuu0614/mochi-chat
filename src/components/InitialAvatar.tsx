interface InitialAvatarProps {
  name: string;
  size?: "sm" | "md";
  className?: string;
}

const AVATAR_GRADIENTS = [
  "from-sky-400 via-blue-500 to-indigo-600",
  "from-violet-400 via-purple-500 to-fuchsia-600",
  "from-emerald-400 via-teal-500 to-cyan-600",
  "from-rose-400 via-pink-500 to-fuchsia-600",
  "from-amber-400 via-orange-500 to-rose-500",
  "from-cyan-400 via-sky-500 to-blue-600",
  "from-indigo-400 via-blue-600 to-violet-600",
  "from-teal-400 via-emerald-500 to-green-600",
];

function pickGradient(seed: string): string {
  const normalized = seed.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function getFirstLetter(name: string): string {
  const chars = Array.from(name.trim());
  if (chars.length === 0) return "?";
  return chars[0].toLocaleUpperCase();
}

export function InitialAvatar({ name, size = "sm", className = "" }: InitialAvatarProps) {
  const letter = getFirstLetter(name);
  const gradient = pickGradient(name);
  const sizeClass = size === "md" ? "h-9 w-9 text-sm" : "h-7 w-7 text-xs";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br font-display font-extrabold text-white shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.5),0_4px_12px_-3px_rgba(0,0,0,0.55)] select-none ${gradient} ${sizeClass} ${className}`}
    >
      {letter}
    </span>
  );
}

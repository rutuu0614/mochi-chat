import { useEffect, useId, useRef, useState } from "react";

interface LaughingEmoji3DProps {
  className?: string;
}

/**
 * Photorealistic glossy 3D laughing emoji with multi-stop subsurface lighting,
 * Fresnel rim light, translucent caustic teardrops, spherical tilt parallax,
 * and continuous synced laughing choreography.
 */
export function LaughingEmoji3D({ className = "h-11 w-11" }: LaughingEmoji3DProps) {
  const uid = useId().replace(/:/g, "");
  const [bursting, setBursting] = useState(false);
  const timerRef = useRef<number | null>(null);

  const id = (name: string) => `le3d-${uid}-${name}`;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleBurst = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setBursting(false);
    window.requestAnimationFrame(() => {
      setBursting(true);
      timerRef.current = window.setTimeout(() => {
        setBursting(false);
        timerRef.current = null;
      }, 620);
    });
  };

  return (
    <button
      type="button"
      onClick={handleBurst}
      aria-label="Инээж буй 3D эможи"
      className={`group relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-visible rounded-full align-middle select-none [perspective:320px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 ${
        bursting ? "laugh3d-burst" : ""
      } ${className}`}
    >
      {/* Grounded dynamic 3D contact shadow */}
      <span
        aria-hidden="true"
        className="laugh3d-shadow pointer-events-none absolute -bottom-1 left-1/2 h-[14%] w-[62%] -translate-x-1/2 rounded-full bg-[#6B3400]/35 blur-[3.5px] dark:bg-black/65"
      />

      {/* 3D Tilting & Chuckling Orb */}
      <span className="laugh3d-body block h-full w-full overflow-visible transition-transform duration-150 group-hover:scale-110 group-active:scale-90">
        <svg
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible drop-shadow-[0_6px_12px_rgba(176,84,0,0.28)] dark:drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]"
        >
          <defs>
            {/* Sphere clip */}
            <clipPath id={id("head-clip")}>
              <circle cx="70" cy="70" r="52" />
            </clipPath>

            {/* Mouth interior clip */}
            <clipPath id={id("mouth-clip")}>
              <path d="M 41 75 C 50 79.5, 90 79.5, 99 75 C 102.5 73.5, 103.5 77, 101.2 82.5 C 96 99, 85 107.5, 70 107.5 C 55 107.5, 44 99, 38.8 82.5 C 36.5 77, 37.5 73.5, 41 75 Z" />
            </clipPath>

            {/* Main 6-stop physically-inspired golden sphere diffuse gradient */}
            <radialGradient
              id={id("skin-base")}
              cx="49"
              cy="39"
              r="82"
              fx="45"
              fy="33"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFBC4" />
              <stop offset="18%" stopColor="#FFE85C" />
              <stop offset="44%" stopColor="#FFC91F" />
              <stop offset="70%" stopColor="#F8980A" />
              <stop offset="88%" stopColor="#DC6603" />
              <stop offset="100%" stopColor="#9C3800" />
            </radialGradient>

            {/* Soft upper-right studio fill wrap */}
            <radialGradient
              id={id("skin-fill")}
              cx="104"
              cy="38"
              r="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFF3A8" stopOpacity="0.48" />
              <stop offset="65%" stopColor="#FFD24C" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#FFD24C" stopOpacity="0" />
            </radialGradient>

            {/* Lower-hemisphere warm ambient occlusion */}
            <radialGradient
              id={id("skin-ao")}
              cx="73"
              cy="124"
              r="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#8E2B00" stopOpacity="0.48" />
              <stop offset="45%" stopColor="#C95200" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#C95200" stopOpacity="0" />
            </radialGradient>

            {/* Subsurface warm chin & cheek glow */}
            <radialGradient
              id={id("skin-bounce")}
              cx="70"
              cy="115"
              r="34"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFE082" stopOpacity="0.62" />
              <stop offset="60%" stopColor="#FFAC33" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFAC33" stopOpacity="0" />
            </radialGradient>

            {/* Cool-sky glass environment reflection along bottom-left rim */}
            <radialGradient
              id={id("rim-cool")}
              cx="26"
              cy="104"
              r="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B8EAFF" stopOpacity="0.4" />
              <stop offset="55%" stopColor="#B8EAFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#B8EAFF" stopOpacity="0" />
            </radialGradient>

            {/* 3D Fresnel perimeter rim light */}
            <radialGradient
              id={id("fresnel-rim")}
              cx="70"
              cy="70"
              r="52"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="79%" stopColor="#FFD97D" stopOpacity="0" />
              <stop offset="91%" stopColor="#FFE9A3" stopOpacity="0.22" />
              <stop offset="97.5%" stopColor="#FFF7D6" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#C95902" stopOpacity="0.55" />
            </radialGradient>

            {/* Top-left studio softbox sheen */}
            <radialGradient
              id={id("softbox")}
              cx="0.42"
              cy="0.35"
              r="0.65"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
              <stop offset="50%" stopColor="#FFFDF0" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFDF0" stopOpacity="0" />
            </radialGradient>

            {/* Crisp clearcoat glossy highlight */}
            <linearGradient id={id("clearcoat")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Rosy blush cheeks (subsurface coral-pink) */}
            <radialGradient id={id("blush")} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FF3B5C" stopOpacity="0.72" />
              <stop offset="48%" stopColor="#FF6B57" stopOpacity="0.42" />
              <stop offset="82%" stopColor="#FF944D" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FF944D" stopOpacity="0" />
            </radialGradient>

            {/* Sculpted espresso-cocoa gradient for eyes & brows */}
            <linearGradient id={id("cocoa-3d")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C4321" />
              <stop offset="38%" stopColor="#3F1B0A" />
              <stop offset="100%" stopColor="#1B0802" />
            </linearGradient>

            {/* Recessed dark-cherry mouth cavity */}
            <radialGradient
              id={id("mouth-cavity")}
              cx="70"
              cy="97"
              r="34"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#781320" />
              <stop offset="45%" stopColor="#460710" />
              <stop offset="82%" stopColor="#240206" />
              <stop offset="100%" stopColor="#160104" />
            </radialGradient>

            {/* Mouth outer lip rim shading */}
            <linearGradient id={id("mouth-rim")} x1="70" y1="73" x2="70" y2="109" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7E2B00" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#A63E00" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#FFE694" stopOpacity="0.65" />
            </linearGradient>

            {/* Curved 3D upper teeth vertical enamel gradient */}
            <linearGradient id={id("teeth-v")} x1="70" y1="75" x2="70" y2="89" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C4C9D6" />
              <stop offset="28%" stopColor="#FFFFFF" />
              <stop offset="82%" stopColor="#F5F7FB" />
              <stop offset="100%" stopColor="#DCE1EC" />
            </linearGradient>

            {/* Cylindrical horizontal shading across the curved teeth */}
            <linearGradient id={id("teeth-h")} x1="40" y1="82" x2="100" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7E869B" stopOpacity="0.52" />
              <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="78%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="100%" stopColor="#7E869B" stopOpacity="0.52" />
            </linearGradient>

            {/* Plump juicy 3D pink tongue */}
            <radialGradient
              id={id("tongue-3d")}
              cx="64"
              cy="94"
              r="24"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFA8B8" />
              <stop offset="32%" stopColor="#FF5272" />
              <stop offset="70%" stopColor="#D61A46" />
              <stop offset="100%" stopColor="#7E0723" />
            </radialGradient>

            {/* Translucent crystal-blue 3D teardrop (left, lit from top-left) */}
            <radialGradient
              id={id("tear-glass-l")}
              cx="-3.5"
              cy="1.5"
              r="20"
              fx="-4.5"
              fy="-1"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#EBFCFF" />
              <stop offset="22%" stopColor="#8CE7FF" />
              <stop offset="56%" stopColor="#1B9EFF" />
              <stop offset="84%" stopColor="#0066E0" />
              <stop offset="100%" stopColor="#003B99" />
            </radialGradient>

            {/* Translucent crystal-blue 3D teardrop (right, lit from same top-left studio key) */}
            <radialGradient
              id={id("tear-glass-r")}
              cx="3.5"
              cy="-1"
              r="20"
              fx="4"
              fy="-3.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#EBFCFF" />
              <stop offset="22%" stopColor="#8CE7FF" />
              <stop offset="56%" stopColor="#1B9EFF" />
              <stop offset="84%" stopColor="#0066E0" />
              <stop offset="100%" stopColor="#003B99" />
            </radialGradient>

            {/* Internal bottom caustic glow inside the teardrop */}
            <radialGradient id={id("tear-caustic")} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#C4FAFF" stopOpacity="0.92" />
              <stop offset="60%" stopColor="#52D6FF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#52D6FF" stopOpacity="0" />
            </radialGradient>

            {/* Gaussian blur filters for smooth volumetric shading */}
            <filter id={id("blur-xs")} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="1.1" />
            </filter>
            <filter id={id("blur-sm")} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.1" />
            </filter>
            <filter id={id("blur-md")} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4.2" />
            </filter>
            <filter id={id("blur-lg")} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6.5" />
            </filter>
            <filter id={id("tear-shadow")} x="-60%" y="-60%" width="220%" height="220%">
              <feDropShadow dx="0" dy="3.5" stdDeviation="2.6" floodColor="#00459E" floodOpacity="0.42" />
            </filter>
          </defs>

          {/* === 1. BASE 3D GOLDEN SPHERE === */}
          <g clipPath={`url(#${id("head-clip")})`}>
            <circle cx="70" cy="70" r="52" fill={`url(#${id("skin-base")})`} />
            <circle cx="70" cy="70" r="52" fill={`url(#${id("skin-fill")})`} />
            <circle cx="70" cy="70" r="52" fill={`url(#${id("skin-ao")})`} />
            <ellipse
              cx="70"
              cy="115"
              rx="34"
              ry="13"
              fill={`url(#${id("skin-bounce")})`}
              filter={`url(#${id("blur-md")})`}
            />
            <circle cx="70" cy="70" r="52" fill={`url(#${id("rim-cool")})`} />

            {/* Counter-gliding studio softbox sheen (simulates fixed overhead light on a tilting 3D ball) */}
            <g className="laugh3d-gloss">
              <ellipse
                cx="51"
                cy="39"
                rx="30"
                ry="16.5"
                transform="rotate(-24 51 39)"
                fill={`url(#${id("softbox")})`}
                filter={`url(#${id("blur-lg")})`}
              />
              <ellipse
                cx="99"
                cy="39"
                rx="11"
                ry="4"
                transform="rotate(34 99 39)"
                fill="#FFF8CC"
                fillOpacity="0.46"
                filter={`url(#${id("blur-sm")})`}
              />
            </g>

            {/* === 2. FACIAL FEATURES (spherical parallax with 3D tilt) === */}
            <g className="laugh3d-face">
              {/* Plump rosy blushing cheeks + puffed cheek-ridge highlights */}
              <g className="laugh3d-cheeks">
                <ellipse
                  cx="39"
                  cy="75"
                  rx="16.5"
                  ry="11.5"
                  fill={`url(#${id("blush")})`}
                  filter={`url(#${id("blur-sm")})`}
                />
                <ellipse
                  cx="101"
                  cy="75"
                  rx="16.5"
                  ry="11.5"
                  fill={`url(#${id("blush")})`}
                  filter={`url(#${id("blur-sm")})`}
                />
                {/* Raised sunlit cheek cushions beneath the squinting eyes */}
                <ellipse
                  cx="45"
                  cy="68.5"
                  rx="10.5"
                  ry="4.2"
                  transform="rotate(-8 45 68.5)"
                  fill="#FFF6BD"
                  fillOpacity="0.54"
                  filter={`url(#${id("blur-sm")})`}
                />
                <ellipse
                  cx="95"
                  cy="68.5"
                  rx="10.5"
                  ry="4.2"
                  transform="rotate(8 95 68.5)"
                  fill="#FFF6BD"
                  fillOpacity="0.54"
                  filter={`url(#${id("blur-sm")})`}
                />
                {/* Glossy peach cheek apex sheen */}
                <ellipse
                  cx="36.5"
                  cy="72"
                  rx="3.4"
                  ry="1.7"
                  transform="rotate(-18 36.5 72)"
                  fill="#FFFFFF"
                  fillOpacity="0.45"
                  filter={`url(#${id("blur-xs")})`}
                />
                <ellipse
                  cx="103.5"
                  cy="72"
                  rx="3.4"
                  ry="1.7"
                  transform="rotate(18 103.5 72)"
                  fill="#FFFFFF"
                  fillOpacity="0.45"
                  filter={`url(#${id("blur-xs")})`}
                />
              </g>

              {/* Subtle caustic cyan-blue shadows cast onto the cheeks by the 3D teardrops */}
              <g className="laugh3d-tear-l">
                <ellipse
                  cx="25"
                  cy="76"
                  rx="9.5"
                  ry="7.5"
                  transform="rotate(-38 25 76)"
                  fill="#004C99"
                  fillOpacity="0.32"
                  filter={`url(#${id("blur-sm")})`}
                />
                <circle
                  cx="24"
                  cy="77"
                  r="4"
                  fill="#70E4FF"
                  fillOpacity="0.42"
                  filter={`url(#${id("blur-sm")})`}
                />
              </g>
              <g className="laugh3d-tear-r">
                <ellipse
                  cx="115"
                  cy="76"
                  rx="9.5"
                  ry="7.5"
                  transform="rotate(38 115 76)"
                  fill="#004C99"
                  fillOpacity="0.32"
                  filter={`url(#${id("blur-sm")})`}
                />
                <circle
                  cx="116"
                  cy="77"
                  r="4"
                  fill="#70E4FF"
                  fillOpacity="0.42"
                  filter={`url(#${id("blur-sm")})`}
                />
              </g>

              {/* Expressive raised 3D eyebrows */}
              <g className="laugh3d-brows">
                {/* Soft brow drop shadows */}
                <path
                  d="M 33 48 Q 42 40.5 53.5 39"
                  stroke="#8C3600"
                  strokeOpacity="0.36"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                  transform="translate(0 2.4)"
                  filter={`url(#${id("blur-xs")})`}
                />
                <path
                  d="M 107 48 Q 98 40.5 86.5 39"
                  stroke="#8C3600"
                  strokeOpacity="0.36"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                  transform="translate(0 2.4)"
                  filter={`url(#${id("blur-xs")})`}
                />
                {/* Sculpted brow bodies */}
                <path
                  d="M 33 48 Q 42 40.5 53.5 39"
                  stroke={`url(#${id("cocoa-3d")})`}
                  strokeWidth="5.4"
                  strokeLinecap="round"
                />
                <path
                  d="M 107 48 Q 98 40.5 86.5 39"
                  stroke={`url(#${id("cocoa-3d")})`}
                  strokeWidth="5.4"
                  strokeLinecap="round"
                />
                {/* Top specular ridge on brows */}
                <path
                  d="M 35.5 46.2 Q 43 40 52 38.6"
                  stroke="#FFD2A6"
                  strokeOpacity="0.42"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M 104.5 46.2 Q 97 40 88 38.6"
                  stroke="#FFD2A6"
                  strokeOpacity="0.42"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </g>

              {/* Sculpted 3D squinting laughing eyes */}
              <g className="laugh3d-eyes">
                {/* Recessed eye-fold AO shadows */}
                <path
                  d="M 37.5 60.5 Q 47.5 48 58 59.5"
                  stroke="#9A3B00"
                  strokeOpacity="0.34"
                  strokeWidth="9.5"
                  strokeLinecap="round"
                  transform="translate(0 2.2)"
                  filter={`url(#${id("blur-sm")})`}
                />
                <path
                  d="M 82 59.5 Q 92.5 48 102.5 60.5"
                  stroke="#9A3B00"
                  strokeOpacity="0.34"
                  strokeWidth="9.5"
                  strokeLinecap="round"
                  transform="translate(0 2.2)"
                  filter={`url(#${id("blur-sm")})`}
                />
                {/* Lower bright cheek-fold catchlights */}
                <path
                  d="M 38.5 64 Q 47.5 53.5 56.5 63"
                  stroke="#FFF5B3"
                  strokeOpacity="0.62"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter={`url(#${id("blur-xs")})`}
                />
                <path
                  d="M 83.5 63 Q 92.5 53.5 101.5 64"
                  stroke="#FFF5B3"
                  strokeOpacity="0.62"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter={`url(#${id("blur-xs")})`}
                />
                {/* Main velvety 3D eye arcs */}
                <path
                  d="M 37.5 60.5 Q 47.5 48 58 59.5"
                  stroke={`url(#${id("cocoa-3d")})`}
                  strokeWidth="6.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 82 59.5 Q 92.5 48 102.5 60.5"
                  stroke={`url(#${id("cocoa-3d")})`}
                  strokeWidth="6.8"
                  strokeLinecap="round"
                />
                {/* Fine specular spine sheen */}
                <path
                  d="M 40.5 58.3 Q 47.5 49.4 55.2 57.5"
                  stroke="#FFD1A3"
                  strokeOpacity="0.38"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M 84.8 57.5 Q 92.5 49.4 99.5 58.3"
                  stroke="#FFD1A3"
                  strokeOpacity="0.38"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>

              {/* Recessed 3D wide-open laughing mouth */}
              <g className="laugh3d-mouth">
                {/* Bright sunlit lower-lip bevel highlight */}
                <path
                  d="M 42 89 C 48.5 103.5, 58.5 110.5, 70 110.5 C 81.5 110.5, 91.5 103.5, 98 89"
                  stroke="#FFF4B0"
                  strokeOpacity="0.78"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  filter={`url(#${id("blur-xs")})`}
                />
                {/* Soft smile dimples at mouth corners */}
                <path
                  d="M 36.5 72.5 Q 34.5 76 37 79.5"
                  stroke="#9C3C00"
                  strokeOpacity="0.38"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  filter={`url(#${id("blur-xs")})`}
                />
                <path
                  d="M 103.5 72.5 Q 105.5 76 103 79.5"
                  stroke="#9C3C00"
                  strokeOpacity="0.38"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  filter={`url(#${id("blur-xs")})`}
                />
                {/* Upper-lip soft recess shadow */}
                <path
                  d="M 41 74.5 C 50 79, 90 79, 99 74.5"
                  stroke="#8A3000"
                  strokeOpacity="0.34"
                  strokeWidth="4"
                  strokeLinecap="round"
                  transform="translate(0 -1.4)"
                  filter={`url(#${id("blur-xs")})`}
                />

                {/* Mouth interior (cavity + curved teeth + bobbing wet tongue) */}
                <g clipPath={`url(#${id("mouth-clip")})`}>
                  <rect x="34" y="70" width="72" height="44" fill={`url(#${id("mouth-cavity")})`} />

                  {/* Plump 3D pink tongue bobbing inside the mouth */}
                  <g className="laugh3d-tongue">
                    <path
                      d="M 48 102 C 50.5 91.5, 62 89.5, 70 95 C 78 89.5, 89.5 91.5, 92 102 C 89 111, 79 113, 70 113 C 61 113, 51 111, 48 102 Z"
                      fill={`url(#${id("tongue-3d")})`}
                    />
                    {/* Tongue center groove (avoid objectBoundingBox filter on zero-width line) */}
                    <path
                      d="M 69.4 95.6 Q 70 102 69.7 108.5"
                      stroke="#8F0B2A"
                      strokeOpacity="0.22"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 69.6 95.6 Q 70 102 69.8 108.2"
                      stroke="#7D0722"
                      strokeOpacity="0.4"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                    {/* Wet glossy highlights on tongue lobes */}
                    <ellipse
                      cx="60"
                      cy="97"
                      rx="4.8"
                      ry="1.9"
                      transform="rotate(-12 60 97)"
                      fill="#FFFFFF"
                      fillOpacity="0.62"
                      filter={`url(#${id("blur-xs")})`}
                    />
                    <ellipse
                      cx="80.5"
                      cy="97"
                      rx="3.4"
                      ry="1.5"
                      transform="rotate(14 80.5 97)"
                      fill="#FFFFFF"
                      fillOpacity="0.42"
                      filter={`url(#${id("blur-xs")})`}
                    />
                  </g>

                  {/* Soft shadow cast downward by upper teeth into throat */}
                  <path
                    d="M 40 85.5 C 51 90.5, 89 90.5, 100 85.5"
                    stroke="#140003"
                    strokeOpacity="0.62"
                    strokeWidth="4.2"
                    filter={`url(#${id("blur-xs")})`}
                  />

                  {/* Gleaming curved 3D upper teeth */}
                  <path
                    d="M 38 73.5 C 49 79, 91 79, 102 73.5 L 98.5 85 C 88 89.2, 52 89.2, 41.5 85 Z"
                    fill={`url(#${id("teeth-v")})`}
                  />
                  {/* Cylindrical side shading across teeth */}
                  <path
                    d="M 38 73.5 C 49 79, 91 79, 102 73.5 L 98.5 85 C 88 89.2, 52 89.2, 41.5 85 Z"
                    fill={`url(#${id("teeth-h")})`}
                  />
                  {/* Subtle enamel gloss strip */}
                  <path
                    d="M 52 83 C 62 84.8, 78 84.8, 88 83"
                    stroke="#FFFFFF"
                    strokeOpacity="0.88"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  {/* Delicate translucent teeth crease hint in center */}
                  <line
                    x1="70"
                    y1="78.5"
                    x2="70"
                    y2="87.2"
                    stroke="#B8C0D2"
                    strokeOpacity="0.34"
                    strokeWidth="0.9"
                  />

                  {/* Inner recessed rim AO */}
                  <path
                    d="M 41 75 C 50 79.5, 90 79.5, 99 75 C 102.5 73.5, 103.5 77, 101.2 82.5 C 96 99, 85 107.5, 70 107.5 C 55 107.5, 44 99, 38.8 82.5 C 36.5 77, 37.5 73.5, 41 75 Z"
                    stroke="#1D0205"
                    strokeOpacity="0.65"
                    strokeWidth="3.2"
                    filter={`url(#${id("blur-xs")})`}
                  />
                </g>

                {/* Crisp bevel border around mouth */}
                <path
                  d="M 41 75 C 50 79.5, 90 79.5, 99 75 C 102.5 73.5, 103.5 77, 101.2 82.5 C 96 99, 85 107.5, 70 107.5 C 55 107.5, 44 99, 38.8 82.5 C 36.5 77, 37.5 73.5, 41 75 Z"
                  stroke={`url(#${id("mouth-rim")})`}
                  strokeWidth="1.5"
                />
              </g>
            </g>

            {/* Top crisp clearcoat glass-dome catchlights + Fresnel rim */}
            <g className="laugh3d-gloss pointer-events-none">
              <ellipse
                cx="44"
                cy="34.5"
                rx="14"
                ry="5.6"
                transform="rotate(-29 44 34.5)"
                fill={`url(#${id("clearcoat")})`}
                filter={`url(#${id("blur-xs")})`}
              />
              <ellipse
                cx="31"
                cy="47.5"
                rx="3.4"
                ry="1.9"
                transform="rotate(-50 31 47.5)"
                fill="#FFFFFF"
                fillOpacity="0.82"
                filter={`url(#${id("blur-xs")})`}
              />
            </g>
            <circle cx="70" cy="70" r="52" fill={`url(#${id("fresnel-rim")})`} />
          </g>

          {/* === 3. FLOATING 3D CRYSTAL TEARDROPS OF JOY (break sphere silhouette) === */}
          <g className="laugh3d-face">
            {/* Left teardrop */}
            <g className="laugh3d-tear-l" filter={`url(#${id("tear-shadow")})`}>
              <g transform="translate(24.5 71) rotate(52) scale(0.96)">
                <path
                  d="M 0 -13.5 C 2.6 -6, 11.2 -0.8, 11.2 6.2 C 11.2 12.6, 6.2 17.5, 0 17.5 C -6.2 17.5, -11.2 12.6, -11.2 6.2 C -11.2 -0.8, -2.6 -6, 0 -13.5 Z"
                  fill={`url(#${id("tear-glass-l")})`}
                  stroke="#D9F7FF"
                  strokeOpacity="0.65"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="1.8"
                  cy="11.5"
                  rx="6.2"
                  ry="3.6"
                  fill={`url(#${id("tear-caustic")})`}
                  filter={`url(#${id("blur-xs")})`}
                />
                <path
                  d="M -6.2 1.5 C -6.8 5.8, -5.2 9.4, -2.4 11.2"
                  stroke="#FFFFFF"
                  strokeOpacity="0.95"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <circle cx="-3.6" cy="-3.4" r="1.45" fill="#FFFFFF" fillOpacity="0.96" />
              </g>
            </g>

            {/* Right teardrop (specular aligned to top-left studio key light) */}
            <g className="laugh3d-tear-r" filter={`url(#${id("tear-shadow")})`}>
              <g transform="translate(115.5 71) rotate(-52) scale(0.96)">
                <path
                  d="M 0 -13.5 C 2.6 -6, 11.2 -0.8, 11.2 6.2 C 11.2 12.6, 6.2 17.5, 0 17.5 C -6.2 17.5, -11.2 12.6, -11.2 6.2 C -11.2 -0.8, -2.6 -6, 0 -13.5 Z"
                  fill={`url(#${id("tear-glass-r")})`}
                  stroke="#D9F7FF"
                  strokeOpacity="0.65"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="-1.8"
                  cy="11.5"
                  rx="6.2"
                  ry="3.6"
                  fill={`url(#${id("tear-caustic")})`}
                  filter={`url(#${id("blur-xs")})`}
                />
                <path
                  d="M 6.0 0.8 C 6.8 4.8, 5.4 8.2, 2.8 10.2"
                  stroke="#FFFFFF"
                  strokeOpacity="0.94"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                />
                <circle cx="3.1" cy="-3.8" r="1.4" fill="#FFFFFF" fillOpacity="0.96" />
              </g>
            </g>
          </g>
        </svg>
      </span>
    </button>
  );
}

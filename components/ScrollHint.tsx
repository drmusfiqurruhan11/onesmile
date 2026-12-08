import { Mouse, ChevronsDown, Hand, MoveVertical } from "lucide-react";

/* "What should I do here?" pill. Desktop + phone get their own wording/icon.
   Solid fill only. GSAP fades it via `className`. */
export default function ScrollHint({
  desktop, mobile, mobileIcon = "scroll", className = "", tone = "light",
}: {
  desktop: string; mobile: string; mobileIcon?: "scroll" | "drag"; className?: string; tone?: "light" | "dark";
}) {
  const box = tone === "light" ? "bg-white text-[var(--ink)]" : "bg-[var(--green-500)] text-white";
  return (
    <div className={`pointer-events-none inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 text-xs font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.15)] md:text-sm ${box} ${className}`}>
      <span className="hidden items-center gap-1 md:flex">
        <Mouse className="h-4 w-4" />
        <ChevronsDown className="h-4 w-4 animate-bounce" />
      </span>
      <span className="flex items-center md:hidden">
        {mobileIcon === "drag" ? <Hand className="h-4 w-4 animate-bounce" /> : <ChevronsDown className="h-4 w-4 animate-bounce" />}
      </span>
      <span className="hidden md:inline">{desktop}</span>
      <span className="md:hidden">{mobile}</span>
      {mobileIcon === "drag" && <MoveVertical className="h-4 w-4 md:hidden" />}
    </div>
  );
}

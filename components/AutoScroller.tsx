"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* Horizontal row that moves by itself one card at a time, and can also be moved by hand:
   swipe (phone), trackpad / shift+wheel, mouse drag, or the arrow buttons (laptop).
   Any touch pauses the auto-move for a few seconds. Clicking into a video (iframe) stops it
   until the pointer leaves the row, so a playing reel is never scrolled away. */
export default function AutoScroller({
  children, interval = 3200, className = "", rowClassName = "", tone = "green", labels = ["Previous", "Next"],
}: { children: ReactNode; interval?: number; className?: string; rowClassName?: string; tone?: "green" | "plum"; labels?: [string, string] }) {
  const row = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const hold = useRef(false);

  const step = () => {
    const el = row.current!;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    return (card?.offsetWidth || 260) + gap;
  };
  const go = (dir: number) => {
    const el = row.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (dir > 0 && el.scrollLeft >= max - 4) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && el.scrollLeft <= 4) el.scrollTo({ left: max, behavior: "smooth" });
    else el.scrollBy({ left: dir * step(), behavior: "smooth" });
  };
  const pause = (ms = 5000) => { pausedUntil.current = Date.now() + ms; };

  useEffect(() => {
    const el = row.current!;
    // Snap cards to the row padding, not the screen edge.
    const pad = () => { const cs = getComputedStyle(el); el.style.scrollPaddingLeft = cs.paddingLeft; el.style.scrollPaddingRight = cs.paddingRight; };
    pad(); window.addEventListener("resize", pad);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    const id = window.setInterval(() => {
      if (reduce || !visible || hold.current || document.hidden || Date.now() < pausedUntil.current) return;
      if (el.scrollWidth <= el.clientWidth + 4) return; // everything already fits
      go(1);
    }, interval);

    // Mouse drag (touch already swipes natively).
    let down = false, sx = 0, sl = 0, moved = false;
    const pd = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.style.scrollSnapType = "none"; };
    const pm = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = sl - dx; pause(); };
    const pu = () => { if (!down) return; down = false; el.style.scrollSnapType = ""; };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    const touch = () => pause(6000);
    const enter = () => { hold.current = true; };
    const leave = () => { hold.current = false; pause(1500); };
    const blur = () => { setTimeout(() => { if (document.activeElement && el.contains(document.activeElement)) hold.current = true; }, 0); };

    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    el.addEventListener("click", click, true);
    el.addEventListener("touchstart", touch, { passive: true });
    el.addEventListener("wheel", touch, { passive: true });
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    window.addEventListener("blur", blur);
    return () => {
      clearInterval(id); io.disconnect(); window.removeEventListener("resize", pad);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      el.removeEventListener("click", click, true);
      el.removeEventListener("touchstart", touch);
      el.removeEventListener("wheel", touch);
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
      window.removeEventListener("blur", blur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interval]);

  const btn = tone === "plum"
    ? ["border border-[var(--plum-600)]/30 text-[var(--plum-600)] bg-white", "bg-[var(--plum-600)] text-white"]
    : ["border border-[var(--green-700)]/30 text-[var(--green-700)] bg-white", "bg-[var(--green-500)] text-white"];

  return (
    <div className={className}>
      <div
        ref={row}
        className={`flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden ${rowClassName}`}
      >
        {children}
      </div>
      <div className="mx-auto mt-6 flex max-w-7xl justify-end gap-2 px-4 md:px-8">
        <button type="button" onClick={() => { pause(); go(-1); }} aria-label={labels[0]} className={`grid h-11 w-11 place-items-center rounded-full ${btn[0]}`}><ChevronLeft className="h-5 w-5" /></button>
        <button type="button" onClick={() => { pause(); go(1); }} aria-label={labels[1]} className={`grid h-11 w-11 place-items-center rounded-full ${btn[1]}`}><ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
}

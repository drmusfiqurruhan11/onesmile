/* Rotating circular badge (CSS animation, GPU transform only). */
export default function Stamp({ className = "", text = "SINCE 2015 · UTTARA'S FIRST MICROSCOPE DENTIST ·" }: { className?: string; text?: string }) {
  return (
    <div className={`relative h-28 w-28 md:h-32 md:w-32 ${className}`}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-[spin_18s_linear_infinite]">
        <defs><path id="stamp-c" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" /></defs>
        <circle cx="60" cy="60" r="58" fill="var(--green-500)" />
        <text fill="#fff" fontSize={/[ঀ-৿]/.test(text) ? 11 : 10.5} fontWeight="600" letterSpacing={/[ঀ-৿]/.test(text) ? 0.5 : 2.2}>
          <textPath href="#stamp-c">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="grid h-11 w-11 place-items-center rounded-full bg-white text-[var(--plum-700)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 8 .4 2.6 1 5.5 2.5 5.5S9.5 17 12 17s3 4 4.5 4 2.1-2.9 2.5-5.5c.5-3.5 2-5 2-8C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z" /></svg>
        </div>
      </div>
    </div>
  );
}

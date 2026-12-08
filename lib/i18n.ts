// Shared language helpers (safe for server and client). English at "/", Bangla at "/bn/...".
export type Lang = "en" | "bn";
/** Prefix an internal path for a language. */
export const lp = (lang: Lang, path: string) => (lang === "bn" ? (path === "/" ? "/bn" : `/bn${path}`) : path);
/** Same page in the other language. */
export const otherLangPath = (path: string) => (path.startsWith("/bn") ? path.replace(/^\/bn/, "") || "/" : path === "/" ? "/bn" : `/bn${path}`);

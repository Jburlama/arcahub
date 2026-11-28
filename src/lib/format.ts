const AREA_EMOJI: Record<string, string> = {
  computacao: "💻",
  biologia: "🧬",
  saude: "🩺",
  engenharia: "⚙️",
  fisica: "⚛️",
  quimica: "🧪",
  educacao: "📚",
  "meio ambiente": "🌱",
};

const GRADIENTS = [
  "from-sky-500 via-blue-600 to-indigo-700",
  "from-purple-500 via-fuchsia-600 to-pink-600",
  "from-emerald-500 via-teal-600 to-cyan-700",
  "from-amber-500 via-orange-600 to-rose-600",
  "from-indigo-500 via-violet-600 to-purple-700",
  "from-rose-500 via-pink-600 to-purple-700",
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

/** Stable visual identity (emoji + gradient) for a knowledge area. */
export function areaStyle(area: string): { emoji: string; gradient: string } {
  const key = norm(area);
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return {
    emoji: AREA_EMOJI[key] ?? "🔬",
    gradient: GRADIENTS[hash % GRADIENTS.length],
  };
}

/** Returns a safe http(s) URL for user-provided links, or null. */
export function toSafeUrl(input?: string): string | null {
  const value = input?.trim();
  if (!value) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Prefixes root-relative asset paths with the configured base path. */
export function assetPath(src: string): string {
  return src.startsWith("/") ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}` : src;
}

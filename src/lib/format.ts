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

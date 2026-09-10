// Paleta de cores das trilhas: cada matéria recebe uma dessas cores e ela se
// repete em todo o sistema (árvore, calendário, gráficos, flashcards) para a
// pessoa reconhecer o assunto de relance. As cores evitam as famílias usadas
// pelos tokens semânticos (laranja/âmbar/vermelho/verde-esmeralda), para não
// confundir "cor da trilha" com "erro", "sucesso" etc.
//
// Cada entrada traz: classes Tailwind prontas (texto/fundo/borda nos dois
// temas) e os valores hexadecimais equivalentes, usados onde é preciso uma
// cor literal (gráficos com Recharts, por exemplo).

export const TRACK_COLORS = {
  azul: {
    label: "Azul",
    text: "text-blue-700 dark:text-blue-400",
    bg: "bg-blue-700 dark:bg-blue-400",
    border: "border-blue-700 dark:border-blue-400",
    chip: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
    hex: { light: "#1d4ed8", dark: "#60a5fa" },
  },
  turquesa: {
    label: "Turquesa",
    text: "text-teal-700 dark:text-teal-400",
    bg: "bg-teal-700 dark:bg-teal-400",
    border: "border-teal-700 dark:border-teal-400",
    chip: "bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300",
    hex: { light: "#0f766e", dark: "#2dd4bf" },
  },
  violeta: {
    label: "Violeta",
    text: "text-violet-700 dark:text-violet-400",
    bg: "bg-violet-700 dark:bg-violet-400",
    border: "border-violet-700 dark:border-violet-400",
    chip: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
    hex: { light: "#6d28d9", dark: "#a78bfa" },
  },
  roxo: {
    label: "Roxo",
    text: "text-purple-700 dark:text-purple-400",
    bg: "bg-purple-700 dark:bg-purple-400",
    border: "border-purple-700 dark:border-purple-400",
    chip: "bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-300",
    hex: { light: "#7e22ce", dark: "#c084fc" },
  },
  magenta: {
    label: "Magenta",
    text: "text-fuchsia-700 dark:text-fuchsia-400",
    bg: "bg-fuchsia-700 dark:bg-fuchsia-400",
    border: "border-fuchsia-700 dark:border-fuchsia-400",
    chip: "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-500/15 dark:text-fuchsia-300",
    hex: { light: "#a21caf", dark: "#e879f9" },
  },
  rosa: {
    label: "Rosa",
    text: "text-pink-700 dark:text-pink-400",
    bg: "bg-pink-700 dark:bg-pink-400",
    border: "border-pink-700 dark:border-pink-400",
    chip: "bg-pink-100 text-pink-800 dark:bg-pink-500/15 dark:text-pink-300",
    hex: { light: "#be185d", dark: "#f472b6" },
  },
  vinho: {
    label: "Vinho",
    text: "text-rose-700 dark:text-rose-400",
    bg: "bg-rose-700 dark:bg-rose-400",
    border: "border-rose-700 dark:border-rose-400",
    chip: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
    hex: { light: "#be123c", dark: "#fb7185" },
  },
  indigo: {
    label: "Índigo",
    text: "text-indigo-700 dark:text-indigo-400",
    bg: "bg-indigo-700 dark:bg-indigo-400",
    border: "border-indigo-700 dark:border-indigo-400",
    chip: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300",
    hex: { light: "#4338ca", dark: "#818cf8" },
  },
  ciano: {
    label: "Ciano",
    text: "text-cyan-700 dark:text-cyan-400",
    bg: "bg-cyan-700 dark:bg-cyan-400",
    border: "border-cyan-700 dark:border-cyan-400",
    chip: "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300",
    hex: { light: "#0e7490", dark: "#22d3ee" },
  },
  lima: {
    label: "Lima",
    text: "text-lime-700 dark:text-lime-400",
    bg: "bg-lime-700 dark:bg-lime-400",
    border: "border-lime-700 dark:border-lime-400",
    chip: "bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300",
    hex: { light: "#4d7c0f", dark: "#a3e635" },
  },
} as const;

export type TrackColorSlug = keyof typeof TRACK_COLORS;

export const TRACK_COLOR_SLUGS = Object.keys(TRACK_COLORS) as TrackColorSlug[];

export function isTrackColorSlug(value: string): value is TrackColorSlug {
  return value in TRACK_COLORS;
}

// Escolhe uma cor ainda não usada nas trilhas ativas da pessoa; se todas já
// estiverem em uso, roda em ciclo.
export function nextAvailableTrackColor(usedSlugs: string[]): TrackColorSlug {
  const disponivel = TRACK_COLOR_SLUGS.find((slug) => !usedSlugs.includes(slug));
  return disponivel ?? TRACK_COLOR_SLUGS[usedSlugs.length % TRACK_COLOR_SLUGS.length];
}

// Conversões de cor puras (HSV/RGB/HEX) usadas pelo seletor cromático
// personalizado do marca-texto (src/components/notes/highlight-color-picker.tsx).
// Nenhuma depende do DOM — só matemática, fácil de testar isoladamente.

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSV {
  h: number; // 0-360
  s: number; // 0-100
  v: number; // 0-100
}

const HEX_REGEX = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export function hexValido(hex: string): boolean {
  return HEX_REGEX.test(hex.trim());
}

export function normalizarHex(hex: string): string {
  const limpo = hex.trim().replace(/^#/, "");
  const expandido =
    limpo.length === 3
      ? limpo
          .split("")
          .map((c) => c + c)
          .join("")
      : limpo;
  return `#${expandido.toLowerCase()}`;
}

export function hexParaRgb(hex: string): RGB | null {
  if (!hexValido(hex)) return null;
  const normalizado = normalizarHex(hex);
  const numero = Number.parseInt(normalizado.slice(1), 16);
  return {
    r: (numero >> 16) & 255,
    g: (numero >> 8) & 255,
    b: numero & 255,
  };
}

export function rgbParaHex({ r, g, b }: RGB): string {
  const canal = (valor: number) => Math.round(Math.min(255, Math.max(0, valor))).toString(16).padStart(2, "0");
  return `#${canal(r)}${canal(g)}${canal(b)}`;
}

export function rgbParaHsv({ r, g, b }: RGB): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : delta / max;
  const v = max;

  return { h, s: s * 100, v: v * 100 };
}

export function hsvParaRgb({ h, s, v }: HSV): RGB {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;

  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

export function hexParaHsv(hex: string): HSV | null {
  const rgb = hexParaRgb(hex);
  return rgb ? rgbParaHsv(rgb) : null;
}

export function hsvParaHex(hsv: HSV): string {
  return rgbParaHex(hsvParaRgb(hsv));
}

// Aplica uma transparência fixa sobre o hex escolhido — um marca-texto sólido
// (opacidade 100%) apagaria o contraste do texto por baixo tanto no tema claro
// quanto no escuro; com uma camada translúcida, a cor de fundo real de cada
// tema continua parcialmente visível por trás, então a legibilidade do texto
// (que herda a cor do parágrafo) se mantém nos dois temas sem precisar de uma
// paleta de destaque diferente por tema.
export function hexParaRgba(hex: string, alfa: number): string {
  const rgb = hexParaRgb(hex) ?? { r: 250, g: 204, b: 21 };
  return `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${alfa})`;
}

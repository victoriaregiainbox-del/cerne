import { TRACK_COLORS, isTrackColorSlug } from "@/lib/design/track-colors";

// Sempre passa por aqui em vez de indexar TRACK_COLORS direto: o campo
// Track.color é uma string livre no banco (podia, em tese, ficar
// desatualizado se a paleta mudar), então isso garante uma cor de reserva
// em vez de quebrar a tela.
export function corDaTrilha(slug: string) {
  return isTrackColorSlug(slug) ? TRACK_COLORS[slug] : TRACK_COLORS.azul;
}

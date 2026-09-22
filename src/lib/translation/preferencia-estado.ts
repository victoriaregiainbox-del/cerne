// Estado global (fora do React) de "tradução ao passar o mouse ligada?" —
// lido de forma síncrona pelo plugin do ProseMirror (que não pode esperar um
// contexto React) e atualizado pelo PreferenciaTraducaoProvider. Mesmo
// padrão de evento customizado em "window" já usado entre o editor e seus
// atalhos (ver rich-text-editor.tsx, "cerne:abrir-color-picker").
let ativado = true;

export function definirPreferenciaTraducaoAtivada(valor: boolean) {
  ativado = valor;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cerne:preferencia-traducao-mudou"));
  }
}

export function preferenciaTraducaoEstaAtivada(): boolean {
  return ativado;
}

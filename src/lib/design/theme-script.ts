// Roda de forma síncrona, antes da primeira pintura da página, para o tema
// certo já aparecer no primeiro quadro (sem piscar claro e depois escurecer).
export const THEME_INIT_SCRIPT = `
(function () {
  try {
    var armazenado = localStorage.getItem("cerne-tema");
    var preferencia = armazenado === "claro" || armazenado === "escuro" ? armazenado : "sistema";
    var escuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolvido = preferencia === "sistema" ? (escuro ? "escuro" : "claro") : preferencia;
    document.documentElement.setAttribute("data-theme", resolvido);
    document.documentElement.setAttribute("data-theme-preferencia", preferencia);
  } catch (erro) {}
})();
`;

// Calcula a posição (fixed, em pixels da viewport) de um balão/pílula
// ancorado a um retângulo (palavra ou seleção), sempre mantendo o elemento
// inteiro dentro da tela — mesmo cuidado que já corrigimos antes no menu
// flutuante do editor (ver DECISOES.md, bug do menu instável).
export function calcularPosicaoFlutuante(
  ancora: DOMRect,
  largura: number,
  altura: number,
  margem = 8
): { top: number; left: number } {
  const espacoAcima = ancora.top;
  const espacoAbaixo = window.innerHeight - ancora.bottom;
  const preferirAbaixo = espacoAbaixo >= altura + margem || espacoAbaixo >= espacoAcima;

  const top = preferirAbaixo
    ? Math.min(ancora.bottom + margem, window.innerHeight - altura - margem)
    : Math.max(ancora.top - altura - margem, margem);

  let left = ancora.left + ancora.width / 2 - largura / 2;
  left = Math.max(margem, Math.min(left, window.innerWidth - largura - margem));

  return { top: Math.max(margem, top), left };
}

import { Card } from "@/components/ui/card";
import { RolagemLateral } from "@/components/ui/rolagem-lateral";
import { formatarDataPorExtenso, formatarHoras } from "@/lib/growth/format";

// Mapa de calor no estilo GitHub: um quadrado por dia, 365 dias, intensidade
// pelo tempo estudado. Não precisa ser client component — o hover usa
// <title> nativo do SVG (funciona em qualquer navegador, sem JS) em vez do
// <Tooltip> de Radix, que exigiria um client component por célula (365
// deles) só para um texto simples.

const CELL = 11;
const GAP = 3;
const CELL_STEP = CELL + GAP;
const LEFT_LABEL_WIDTH = 26;
const MONTH_LABEL_HEIGHT = 16;

const NOMES_MES = [
  "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez",
];

const ROTULOS_LINHA: Record<number, string> = { 1: "seg", 3: "qua", 5: "sex" };

// 5 níveis (0 a 4): sem estudo, e mais quatro faixas por minutos estudados.
// Faixas fixas em vez de quartis dos dias não-zero: mais previsível de
// entender ("menos de 30 min" sempre significa a mesma coisa), e não muda de
// significado conforme o histórico da pessoa cresce.
function nivelDeIntensidade(segundos: number): 0 | 1 | 2 | 3 | 4 {
  const minutos = segundos / 60;
  if (minutos <= 0) return 0;
  if (minutos < 30) return 1;
  if (minutos < 60) return 2;
  if (minutos < 120) return 3;
  return 4;
}

const OPACIDADE_POR_NIVEL: Record<0 | 1 | 2 | 3 | 4, number> = {
  0: 0,
  1: 0.3,
  2: 0.55,
  3: 0.78,
  4: 1,
};

export function HeatmapAnual({ dados }: { dados: Array<{ data: string; segundos: number }> }) {
  if (dados.length === 0) {
    return (
      <Card>
        <h3 className="text-sm font-semibold text-fg">Mapa de calor anual</h3>
        <p className="mt-3 text-sm text-fg-muted">Ainda não há dados suficientes.</p>
      </Card>
    );
  }

  const primeiraData = new Date(`${dados[0].data}T00:00:00Z`);
  const diaSemanaInicial = primeiraData.getUTCDay();
  const totalColunas = Math.ceil((diaSemanaInicial + dados.length) / 7);

  const celulas = dados.map((dia, indice) => {
    const posicao = diaSemanaInicial + indice;
    return { ...dia, coluna: Math.floor(posicao / 7), linha: posicao % 7 };
  });

  const primeiroDiaDaColuna = new Map<number, string>();
  for (const celula of celulas) {
    if (!primeiroDiaDaColuna.has(celula.coluna)) primeiroDiaDaColuna.set(celula.coluna, celula.data);
  }

  const rotulosMes: { coluna: number; rotulo: string }[] = [];
  let ultimoMesRotulado = -1;
  for (let coluna = 0; coluna < totalColunas; coluna++) {
    const dataColuna = primeiroDiaDaColuna.get(coluna);
    if (!dataColuna) continue;
    const mes = new Date(`${dataColuna}T00:00:00Z`).getUTCMonth();
    if (mes !== ultimoMesRotulado) {
      rotulosMes.push({ coluna, rotulo: NOMES_MES[mes] });
      ultimoMesRotulado = mes;
    }
  }

  const totalEstudado = dados.reduce((soma, d) => soma + d.segundos, 0);
  const largura = LEFT_LABEL_WIDTH + totalColunas * CELL_STEP - GAP;
  const altura = MONTH_LABEL_HEIGHT + 7 * CELL_STEP - GAP;

  return (
    <Card className="space-y-4">
      <h3 className="text-sm font-semibold text-fg">Mapa de calor anual</h3>

      <RolagemLateral>
        <svg
          viewBox={`0 0 ${largura} ${altura}`}
          width={largura}
          height={altura}
          role="img"
          aria-label="Mapa de calor de estudo dos últimos 365 dias"
          className="min-w-[640px]"
        >
          {rotulosMes.map(({ coluna, rotulo }) => (
            <text
              key={coluna}
              x={LEFT_LABEL_WIDTH + coluna * CELL_STEP}
              y={MONTH_LABEL_HEIGHT - 5}
              className="fill-fg-subtle"
              style={{ font: "10px var(--font-sans)" }}
            >
              {rotulo}
            </text>
          ))}

          {Object.entries(ROTULOS_LINHA).map(([linha, rotulo]) => (
            <text
              key={linha}
              x={0}
              y={MONTH_LABEL_HEIGHT + Number(linha) * CELL_STEP + CELL - 1}
              className="fill-fg-subtle"
              style={{ font: "9px var(--font-sans)" }}
            >
              {rotulo}
            </text>
          ))}

          {celulas.map((celula) => {
            const nivel = nivelDeIntensidade(celula.segundos);
            const descricao =
              celula.segundos > 0
                ? `${formatarDataPorExtenso(celula.data)} — ${formatarHoras(celula.segundos)} estudados`
                : `${formatarDataPorExtenso(celula.data)} — nenhum estudo registrado`;

            return (
              <rect
                key={celula.data}
                x={LEFT_LABEL_WIDTH + celula.coluna * CELL_STEP}
                y={MONTH_LABEL_HEIGHT + celula.linha * CELL_STEP}
                width={CELL}
                height={CELL}
                rx={2.5}
                className="stroke-border"
                style={{
                  fill: "var(--color-primary)",
                  fillOpacity: OPACIDADE_POR_NIVEL[nivel],
                  strokeWidth: nivel === 0 ? 1 : 0,
                }}
              >
                <title>{descricao}</title>
              </rect>
            );
          })}
        </svg>
      </RolagemLateral>

      <div className="flex items-center gap-2 text-xs text-fg-subtle">
        <span>Menos</span>
        {([0, 1, 2, 3, 4] as const).map((nivel) =>
          nivel === 0 ? (
            <span
              key={nivel}
              className="inline-block h-2.5 w-2.5 rounded-sm border border-border"
            />
          ) : (
            <span
              key={nivel}
              className="inline-block h-2.5 w-2.5 rounded-sm bg-primary"
              style={{ opacity: OPACIDADE_POR_NIVEL[nivel] }}
            />
          )
        )}
        <span>Mais</span>
      </div>

      {totalEstudado === 0 ? (
        <p className="text-sm text-fg-muted">
          Nenhum estudo registrado nos últimos 365 dias — comece uma sessão para ver seu progresso aqui.
        </p>
      ) : null}
    </Card>
  );
}

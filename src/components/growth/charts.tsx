"use client";

import { BarChart3, TrendingUp, BrainCircuit, PieChart as PieChartIcon, CalendarRange } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { useTheme } from "@/components/providers/theme-provider";
import { useCssColor } from "@/components/growth/use-css-color";
import { formatarDataCurta, formatarDuracaoEixo, formatarHoras } from "@/lib/growth/format";
import { isTrackColorSlug, TRACK_COLOR_SLUGS } from "@/lib/design/track-colors";

const TOOLTIP_STYLE = {
  background: "var(--color-surface)",
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius-md)",
  color: "var(--color-fg)",
  fontSize: "0.8125rem",
};

function ChartCard({
  titulo,
  icone,
  vazio,
  mensagemVazia,
  children,
}: {
  titulo: string;
  icone: React.ReactNode;
  vazio: boolean;
  mensagemVazia: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
        {icone}
        {titulo}
      </h3>
      {vazio ? (
        <EmptyState icone={icone} titulo="Sem dados ainda" descricao={mensagemVazia} />
      ) : (
        children
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------
// Horas por matéria
// ---------------------------------------------------------------------

export function HorasPorMateriaChart({
  dados,
}: {
  dados: Array<{ trackId: string; titulo: string; cor: string; segundos: number }>;
}) {
  const { resolvido } = useTheme();
  const vazio = dados.length === 0;

  return (
    <ChartCard
      titulo="Horas por matéria (últimos 30 dias)"
      icone={<BarChart3 className="h-4 w-4 text-fg-muted" />}
      vazio={vazio}
      mensagemVazia="Registre sessões de estudo para ver o tempo dedicado a cada trilha."
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(valor: number) => formatarDuracaoEixo(valor)}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <YAxis
              type="category"
              dataKey="titulo"
              width={110}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <Tooltip
              formatter={(valor) => formatarHoras(Number(valor))}
              contentStyle={TOOLTIP_STYLE}
              cursor={{ fill: "var(--color-bg-subtle)" }}
            />
            <Bar dataKey="segundos" radius={[0, 6, 6, 0]} maxBarSize={28}>
              {dados.map((entrada) => (
                <Cell key={entrada.trackId} fill={corDaTrilha(entrada.cor).hex[resolvido === "escuro" ? "dark" : "light"]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ---------------------------------------------------------------------
// Evolução de acerto
// ---------------------------------------------------------------------

export function EvolucaoAcertoChart({
  dados,
}: {
  dados: Array<{ semana: string; percentualAcerto: number | null; totalRespondidas: number }>;
}) {
  const cor = useCssColor("--primary");
  const vazio = dados.every((d) => d.totalRespondidas === 0);

  return (
    <ChartCard
      titulo="Evolução de acerto em questões"
      icone={<TrendingUp className="h-4 w-4 text-fg-muted" />}
      vazio={vazio}
      mensagemVazia="Responda questões em simulados ou na prática para acompanhar sua evolução."
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dados} margin={{ left: -8, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="semana"
              tickFormatter={(valor: string) => formatarDataCurta(valor)}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(valor: number) => `${valor}%`}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <Tooltip
              labelFormatter={(valor) => formatarDataCurta(String(valor))}
              formatter={(valor) => (valor === null ? ["Sem questões", ""] : [`${valor}%`, "Acerto"])}
              contentStyle={TOOLTIP_STYLE}
            />
            <Line
              type="monotone"
              dataKey="percentualAcerto"
              stroke={cor}
              strokeWidth={2}
              dot={{ r: 3, fill: cor }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ---------------------------------------------------------------------
// Curva de retenção
// ---------------------------------------------------------------------

export function CurvaRetencaoChart({
  dados,
}: {
  dados: Array<{ semana: string; taxaRetencao: number | null }>;
}) {
  const cor = useCssColor("--success");
  const vazio = dados.every((d) => d.taxaRetencao === null);

  return (
    <ChartCard
      titulo="Curva de retenção"
      icone={<BrainCircuit className="h-4 w-4 text-fg-muted" />}
      vazio={vazio}
      mensagemVazia="Revise cartões de tópicos ou flashcards para acompanhar sua retenção."
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dados} margin={{ left: -8, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="semana"
              tickFormatter={(valor: string) => formatarDataCurta(valor)}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(valor: number) => `${valor}%`}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <Tooltip
              labelFormatter={(valor) => formatarDataCurta(String(valor))}
              formatter={(valor) => (valor === null ? ["Sem revisões", ""] : [`${valor}%`, "Retenção"])}
              contentStyle={TOOLTIP_STYLE}
            />
            <Line
              type="monotone"
              dataKey="taxaRetencao"
              stroke={cor}
              strokeWidth={2}
              dot={{ r: 3, fill: cor }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ---------------------------------------------------------------------
// Distribuição por tipo de atividade
// ---------------------------------------------------------------------

const COR_POR_TIPO_ATIVIDADE: Record<string, (typeof TRACK_COLOR_SLUGS)[number]> = {
  PRATICA: "azul",
  QUESTAO: "turquesa",
  PROJETO: "violeta",
  LEITURA: "magenta",
  FLASHCARD: "lima",
};

function corDaAtividade(tipo: string, indice: number): (typeof TRACK_COLOR_SLUGS)[number] {
  const slug = COR_POR_TIPO_ATIVIDADE[tipo];
  if (slug && isTrackColorSlug(slug)) return slug;
  return TRACK_COLOR_SLUGS[indice % TRACK_COLOR_SLUGS.length];
}

export function DistribuicaoAtividadeChart({
  dados,
}: {
  dados: Array<{ tipo: string; rotulo: string; segundos: number }>;
}) {
  const { resolvido } = useTheme();
  const vazio = dados.length === 0;

  return (
    <ChartCard
      titulo="Distribuição por tipo de atividade (últimos 30 dias)"
      icone={<PieChartIcon className="h-4 w-4 text-fg-muted" />}
      vazio={vazio}
      mensagemVazia="Registre sessões de estudo com diferentes tipos de atividade para ver essa distribuição."
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dados}
              dataKey="segundos"
              nameKey="rotulo"
              innerRadius={50}
              outerRadius={90}
              paddingAngle={2}
            >
              {dados.map((entrada, indice) => (
                <Cell
                  key={entrada.tipo}
                  fill={corDaTrilha(corDaAtividade(entrada.tipo, indice)).hex[resolvido === "escuro" ? "dark" : "light"]}
                />
              ))}
            </Pie>
            <Tooltip formatter={(valor) => formatarHoras(Number(valor))} contentStyle={TOOLTIP_STYLE} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "var(--color-fg-muted)" }}
              formatter={(valor: string) => <span style={{ color: "var(--color-fg-muted)" }}>{valor}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ---------------------------------------------------------------------
// Comparação entre semanas
// ---------------------------------------------------------------------

export function ComparacaoSemanasChart({
  dados,
}: {
  dados: Array<{ semana: string; segundosEstudados: number; topicosConcluidos: number }>;
}) {
  const corHoras = useCssColor("--primary");
  const corTopicos = useCssColor("--info");
  const vazio = dados.every((d) => d.segundosEstudados === 0 && d.topicosConcluidos === 0);

  const dadosEmHoras = dados.map((d) => ({
    ...d,
    horas: Math.round((d.segundosEstudados / 3600) * 10) / 10,
  }));

  return (
    <ChartCard
      titulo="Comparação entre semanas"
      icone={<CalendarRange className="h-4 w-4 text-fg-muted" />}
      vazio={vazio}
      mensagemVazia="Estude e conclua tópicos por algumas semanas para comparar seu ritmo."
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={dadosEmHoras} margin={{ left: -16, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="semana"
              tickFormatter={(valor: string) => formatarDataCurta(valor)}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
            />
            <YAxis
              yAxisId="horas"
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
              label={{ value: "Horas", angle: -90, position: "insideLeft", fill: "var(--color-fg-subtle)", fontSize: 11 }}
            />
            <YAxis
              yAxisId="topicos"
              orientation="right"
              allowDecimals={false}
              tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
              stroke="var(--color-border)"
              label={{ value: "Tópicos", angle: 90, position: "insideRight", fill: "var(--color-fg-subtle)", fontSize: 11 }}
            />
            <Tooltip
              labelFormatter={(valor) => formatarDataCurta(String(valor))}
              formatter={(valor, nome) =>
                nome === "Horas" ? [`${valor}h`, "Horas estudadas"] : [valor, "Tópicos concluídos"]
              }
              contentStyle={TOOLTIP_STYLE}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: "var(--color-fg-muted)" }} />
            <Bar yAxisId="horas" dataKey="horas" name="Horas" fill={corHoras} radius={[4, 4, 0, 0]} maxBarSize={32} />
            <Line
              yAxisId="topicos"
              type="monotone"
              dataKey="topicosConcluidos"
              name="Tópicos"
              stroke={corTopicos}
              strokeWidth={2}
              dot={{ r: 3, fill: corTopicos }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

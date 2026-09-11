// Catálogo de conquistas do Cerne. Cada entrada é semeada como uma linha
// `Achievement` no banco (ver prisma/seed.ts) — o `iconLucide` só existe
// aqui, no momento da semeadura, pra gerar o SVG estático que fica salvo em
// `Achievement.iconSvg`; o app em produção nunca importa lucide-react para
// isso, só lê a string já pronta do banco.
//
// `criteria` é interpretado por growth/achievements.ts (verificarConquistas).
// Os limiares foram escolhidos para marcar marcos reais de uso do Cerne, não
// números arredondados aleatórios: 3/7/30/100 dias de sequência cobrem "deu
// o primeiro passo", "pegou o ritmo da semana", "virou hábito" e "é rotina
// mesmo"; os demais seguem a mesma lógica de progressão.

export type CriterioConquista =
  | { tipo: "primeira_sessao" }
  | { tipo: "streak"; dias: number }
  | { tipo: "horas_totais"; horas: number }
  | { tipo: "topicos_dominados"; quantidade: number }
  | { tipo: "questoes_respondidas"; quantidade: number }
  | { tipo: "nota_simulado"; percentual: number }
  | { tipo: "trilhas_concluidas"; quantidade: number }
  | { tipo: "revisoes_feitas"; quantidade: number }
  | { tipo: "retencao_minima"; percentual: number; revisoesMinimas: number };

export interface DefinicaoConquista {
  key: string;
  title: string;
  description: string;
  iconLucide: string; // nome do componente exportado por lucide-react
  criteria: CriterioConquista;
}

export const CATALOGO_CONQUISTAS: DefinicaoConquista[] = [
  {
    key: "primeiro_passo",
    title: "Primeiro passo",
    description: "Você registrou sua primeira sessão de estudo no Cerne.",
    iconLucide: "Footprints",
    criteria: { tipo: "primeira_sessao" },
  },
  {
    key: "streak_3",
    title: "Primeira sequência",
    description: "Estudou 3 dias seguidos.",
    iconLucide: "Flame",
    criteria: { tipo: "streak", dias: 3 },
  },
  {
    key: "streak_7",
    title: "Semana completa",
    description: "Estudou 7 dias seguidos sem quebrar a sequência.",
    iconLucide: "CalendarCheck2",
    criteria: { tipo: "streak", dias: 7 },
  },
  {
    key: "streak_30",
    title: "Virou hábito",
    description: "Manteve uma sequência de 30 dias de estudo.",
    iconLucide: "Mountain",
    criteria: { tipo: "streak", dias: 30 },
  },
  {
    key: "streak_100",
    title: "Cem dias seguidos",
    description: "Cem dias consecutivos estudando — constância rara.",
    iconLucide: "Crown",
    criteria: { tipo: "streak", dias: 100 },
  },
  {
    key: "horas_10",
    title: "Dez horas de estudo",
    description: "Acumulou 10 horas de estudo registradas no Cerne.",
    iconLucide: "Clock",
    criteria: { tipo: "horas_totais", horas: 10 },
  },
  {
    key: "horas_50",
    title: "Cinquenta horas",
    description: "Acumulou 50 horas de estudo registradas no Cerne.",
    iconLucide: "Hourglass",
    criteria: { tipo: "horas_totais", horas: 50 },
  },
  {
    key: "horas_200",
    title: "Duzentas horas",
    description: "Acumulou 200 horas de estudo — um investimento sério.",
    iconLucide: "Timer",
    criteria: { tipo: "horas_totais", horas: 200 },
  },
  {
    key: "topicos_10",
    title: "Dez tópicos dominados",
    description: "Alcançou o domínio em 10 tópicos.",
    iconLucide: "BookOpenCheck",
    criteria: { tipo: "topicos_dominados", quantidade: 10 },
  },
  {
    key: "topicos_50",
    title: "Cinquenta tópicos dominados",
    description: "Alcançou o domínio em 50 tópicos.",
    iconLucide: "Layers",
    criteria: { tipo: "topicos_dominados", quantidade: 50 },
  },
  {
    key: "topicos_100",
    title: "Cem tópicos dominados",
    description: "Alcançou o domínio em 100 tópicos — uma base sólida de conhecimento.",
    iconLucide: "GraduationCap",
    criteria: { tipo: "topicos_dominados", quantidade: 100 },
  },
  {
    key: "questoes_100",
    title: "Cem questões respondidas",
    description: "Respondeu 100 questões entre simulados e prática.",
    iconLucide: "ListChecks",
    criteria: { tipo: "questoes_respondidas", quantidade: 100 },
  },
  {
    key: "questoes_500",
    title: "Quinhentas questões respondidas",
    description: "Respondeu 500 questões — repertório amplo de prática.",
    iconLucide: "Target",
    criteria: { tipo: "questoes_respondidas", quantidade: 500 },
  },
  {
    key: "simulado_nota_alta",
    title: "Nota alta no simulado",
    description: "Terminou um simulado com 90% de acerto ou mais.",
    iconLucide: "Medal",
    criteria: { tipo: "nota_simulado", percentual: 90 },
  },
  {
    key: "trilha_concluida",
    title: "Primeira trilha concluída",
    description: "Concluiu todos os tópicos de uma trilha.",
    iconLucide: "Trophy",
    criteria: { tipo: "trilhas_concluidas", quantidade: 1 },
  },
  {
    key: "trilhas_3",
    title: "Três trilhas concluídas",
    description: "Concluiu três trilhas inteiras de estudo.",
    iconLucide: "Award",
    criteria: { tipo: "trilhas_concluidas", quantidade: 3 },
  },
  {
    key: "revisoes_100",
    title: "Cem revisões feitas",
    description: "Completou 100 revisões espaçadas de tópicos e flashcards.",
    iconLucide: "RotateCw",
    criteria: { tipo: "revisoes_feitas", quantidade: 100 },
  },
  {
    key: "retencao_alta",
    title: "Retenção acima de 90%",
    description: "Mantém taxa de retenção acima de 90% com histórico consistente de revisões.",
    iconLucide: "BrainCircuit",
    criteria: { tipo: "retencao_minima", percentual: 90, revisoesMinimas: 30 },
  },
];

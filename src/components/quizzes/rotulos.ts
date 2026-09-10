export const ROTULO_TIPO_QUESTAO: Record<string, string> = {
  MULTIPLA_ESCOLHA: "Múltipla escolha",
  VERDADEIRO_FALSO: "Verdadeiro ou falso",
  RESPOSTA_CURTA: "Resposta curta",
  ASSOCIACAO: "Associação",
};

export const ROTULO_DIFICULDADE: Record<string, string> = {
  INTRODUTORIO: "Introdutório",
  BASICO: "Básico",
  INTERMEDIARIO: "Intermediário",
  AVANCADO: "Avançado",
  ESPECIALISTA: "Especialista",
};

export const TOM_DIFICULDADE: Record<string, "neutro" | "info" | "primario" | "aviso" | "perigo"> = {
  INTRODUTORIO: "info",
  BASICO: "neutro",
  INTERMEDIARIO: "primario",
  AVANCADO: "aviso",
  ESPECIALISTA: "perigo",
};

export interface OpcaoQuestao {
  id: string;
  texto: string;
}

export interface OpcoesAssociacao {
  esquerda: OpcaoQuestao[];
  direita: OpcaoQuestao[];
}

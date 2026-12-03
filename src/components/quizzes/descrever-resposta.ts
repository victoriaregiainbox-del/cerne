import type { OpcaoQuestao, OpcoesAssociacao } from "./rotulos";

// Escreve o gabarito de uma questão em texto corrido, para mostrar à pessoa
// DEPOIS de corrigir a prova (ex.: "Cloroplasto", "Verdadeiro",
// "Glicólise → Citoplasma · Krebs → Mitocôndria"). Função pura.
export function descreverRespostaCorreta(tipo: string, opcoes: unknown, correta: unknown): string {
  switch (tipo) {
    case "MULTIPLA_ESCOLHA": {
      const lista = Array.isArray(opcoes) ? (opcoes as OpcaoQuestao[]) : [];
      return lista.find((opcao) => opcao.id === correta)?.texto ?? "";
    }
    case "VERDADEIRO_FALSO":
      return correta === true ? "Verdadeiro" : "Falso";
    case "RESPOSTA_CURTA":
      return typeof correta === "string" ? correta : "";
    case "ASSOCIACAO": {
      const { esquerda = [], direita = [] } = (opcoes as OpcoesAssociacao | null) ?? {};
      const pares = (correta as Record<string, string> | null) ?? {};
      return esquerda
        .map((item) => {
          const par = direita.find((candidato) => candidato.id === pares[item.id]);
          return par ? `${item.texto} → ${par.texto}` : null;
        })
        .filter((linha): linha is string => linha !== null)
        .join(" · ");
    }
    default:
      return "";
  }
}

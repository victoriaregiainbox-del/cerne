export const ROTULO_PERIODO_META: Record<string, string> = {
  DIARIA: "Diária",
  SEMANAL: "Semanal",
  MENSAL: "Mensal",
};

export const ROTULO_METRICA_META: Record<string, string> = {
  TEMPO_MINUTOS: "Tempo de estudo",
  TOPICOS: "Tópicos concluídos",
  QUESTOES: "Questões respondidas",
};

export function formatarValorMeta(metrica: string, valor: number): string {
  if (metrica === "TEMPO_MINUTOS") {
    const horas = Math.floor(valor / 60);
    const minutos = Math.round(valor % 60);
    if (horas === 0) return `${minutos} min`;
    return minutos === 0 ? `${horas} h` : `${horas} h ${minutos} min`;
  }
  const unidade = metrica === "TOPICOS" ? (valor === 1 ? "tópico" : "tópicos") : valor === 1 ? "questão" : "questões";
  return `${valor} ${unidade}`;
}

export const DIAS_DA_SEMANA_ABREVIADOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const DIAS_DA_SEMANA_COMPLETOS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export function formatarHorario(minutosDoDia: number): string {
  const horas = Math.floor(minutosDoDia / 60);
  const minutos = minutosDoDia % 60;
  return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}`;
}

export function minutosParaHorario(horario: string): number {
  const [horas, minutos] = horario.split(":").map(Number);
  return horas * 60 + minutos;
}

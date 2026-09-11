// Formatação compartilhada entre as telas de progresso e relatório semanal —
// evita duplicar as mesmas contas de horas/minutos e datas em cada página.

export function formatarHoras(segundos: number): string {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.round((segundos % 3600) / 60);
  if (horas === 0) return `${minutos} min`;
  if (minutos === 0) return `${horas}h`;
  return `${horas}h ${minutos}min`;
}

// Igual a formatarHoras, mas com granularidade de segundos para valores bem
// pequenos — usada só nos eixos de gráfico. formatarHoras sozinha arredonda
// tudo abaixo de 1 min para "0 min", o que faz o eixo do Recharts mostrar
// vários ticks idênticos quando o intervalo de dados ainda é pequeno (ex.:
// alguém que acabou de começar a estudar).
export function formatarDuracaoEixo(segundos: number): string {
  if (segundos < 60) return `${Math.round(segundos)}s`;
  return formatarHoras(segundos);
}

export function formatarDataCurta(data: Date | string): string {
  const valor = typeof data === "string" ? new Date(`${data}T00:00:00`) : data;
  return valor.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function formatarDataPorExtenso(data: Date | string): string {
  const valor = typeof data === "string" ? new Date(`${data}T00:00:00`) : data;
  return valor.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export function formatarPercentual(valor: number | null): string {
  return valor === null ? "—" : `${valor}%`;
}

export function formatarVariacao(valor: number | null): string {
  if (valor === null) return "—";
  const sinal = valor > 0 ? "+" : "";
  return `${sinal}${valor}%`;
}

// `weekStart` em relatorio.ts é sempre construído em horário local
// (`inicioDaSemana`/`inicioDoDia` usam getFullYear/getMonth/getDate, não
// toISOString), então o parâmetro de rota "/relatorios/[semana]" também
// precisa ser lido e escrito em horário local — usar toISOString aqui
// deslocaria a data em fusos com diferença negativa de UTC.
export function chaveDeSemanaLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function parseChaveData(chave: string): Date {
  const [ano, mes, dia] = chave.split("-").map(Number);
  return new Date(ano, (mes ?? 1) - 1, dia ?? 1);
}

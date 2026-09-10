interface TopicoComStatus {
  status: string;
  subtopics?: TopicoComStatus[];
}

export function achatarTopicos<T extends TopicoComStatus>(topicos: T[]): T[] {
  return topicos.flatMap((topico) => [
    topico,
    ...achatarTopicos((topico.subtopics ?? []) as T[]),
  ]);
}

export function calcularProgresso(topicos: TopicoComStatus[]): number {
  const todos = achatarTopicos(topicos);
  if (todos.length === 0) return 0;
  const concluidos = todos.filter((t) => t.status === "CONCLUIDO" || t.status === "DOMINADO").length;
  return Math.round((concluidos / todos.length) * 100);
}

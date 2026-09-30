interface TopicoComStatus {
  status: string;
  subtopics?: TopicoComStatus[];
}

interface ModuloComProgresso {
  topics: TopicoComStatus[];
  manualCompletedAt?: Date | string | null;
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

// Progresso por módulo, eixo ou trilha inteira, considerando que nem todo
// módulo é dividido em tópicos: cursos simples (uma aula introdutória, por
// exemplo) não precisam da estrutura inteira só pra ter um progresso. Um
// módulo SEM tópicos cadastrados vira uma única unidade de progresso,
// controlada pelo "Marcar como estudado" manual (`manualCompletedAt`); um
// módulo COM tópicos continua usando o status de cada um deles, como antes —
// o manual é ignorado nesse caso (ver TrackTree, o toggle nem aparece).
function unidadesDoModulo(modulo: ModuloComProgresso): boolean[] {
  if (modulo.topics.length > 0) {
    return achatarTopicos(modulo.topics).map((t) => t.status === "CONCLUIDO" || t.status === "DOMINADO");
  }
  return [!!modulo.manualCompletedAt];
}

export function calcularProgressoDosModulos(modulos: ModuloComProgresso[]): number {
  const unidades = modulos.flatMap(unidadesDoModulo);
  if (unidades.length === 0) return 0;
  const concluidas = unidades.filter(Boolean).length;
  return Math.round((concluidas / unidades.length) * 100);
}

// Compartilhado entre generator.ts, replanejamento.ts e service.ts — os três
// arquivos desta pasta lidam com os mesmos recursos (CalendarEvent, Goal,
// Track) e precisam do mesmo erro de permissão para o `instanceof` funcionar
// entre eles (por isso, ao contrário de tracks/service.ts e quizzes/service.ts,
// aqui vale a pena centralizar em vez de duplicar a classe por arquivo).
export class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

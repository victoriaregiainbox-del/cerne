import { z } from "zod";

// Validação das anotações. O conteúdo rico em si (contentJson) vem pronto do
// editor Tiptap via editor.getJSON() — só validamos que é um objeto presente,
// não a estrutura interna do documento ProseMirror (isso é responsabilidade
// do próprio editor).
//
// Deliberadamente não usa z.record(): a sondagem interna de tipo do Zod v4
// (baseada em Object.prototype.toString/Symbol.toStringTag) esbarra num erro
// real do runtime de Server Actions do Next ("Cannot access toStringTag on
// the server... temporary client reference") quando o valor chega pela
// fronteira RSC de uma Server Action — bug real encontrado durante o teste ao
// vivo desta fase, reproduzido com o documento verdadeiro do Tiptap. Uma
// checagem simples de "é objeto, não é array, não é nulo" evita a sondagem
// problemática e é suficiente aqui, já que a validação da estrutura interna
// do documento é responsabilidade do próprio editor, não desta camada.
export const conteudoRicoSchema = z.custom<Record<string, unknown>>(
  (valor) => typeof valor === "object" && valor !== null && !Array.isArray(valor),
  { message: "Conteúdo da anotação inválido." }
);

export const criarAnotacaoSchema = z.object({
  titulo: z.string().trim().min(1, "Dê um título para a anotação.").max(200),
  conteudo: conteudoRicoSchema,
  topicId: z.string().trim().min(1).optional(),
  // Só é usado de verdade quando topicId não vem junto — com tópico, a
  // trilha é sempre derivada dele (ver notes/service.ts). Permite uma
  // anotação "avulsa" (sem tópico) que ainda apareça nas anotações da
  // trilha, criada a partir da aba "Anotações" do curso.
  trackId: z.string().trim().min(1).optional(),
  // Só vale quando topicId não vem junto (com tópico, o módulo é derivado dele).
  moduleId: z.string().trim().min(1).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
});

export const atualizarAnotacaoSchema = z.object({
  titulo: z.string().trim().min(1, "Dê um título para a anotação.").max(200).optional(),
  conteudo: conteudoRicoSchema.optional(),
  topicId: z.string().trim().min(1).nullable().optional(),
  trackId: z.string().trim().min(1).optional(),
  moduleId: z.string().trim().min(1).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
});

export const filtrosAnotacoesSchema = z.object({
  trackId: z.string().trim().min(1).optional(),
  topicId: z.string().trim().min(1).optional(),
  tag: z.string().trim().min(1).optional(),
  busca: z.string().trim().min(1).optional(),
});

export type DadosCriarAnotacao = z.infer<typeof criarAnotacaoSchema>;
export type DadosAtualizarAnotacao = z.infer<typeof atualizarAnotacaoSchema>;
export type FiltrosAnotacoes = z.infer<typeof filtrosAnotacoesSchema>;

import type Anthropic from "@anthropic-ai/sdk";

import { obterClienteAnthropic, MODELO_PADRAO } from "@/lib/ai/anthropic-client";
import type { MensagemAssistente } from "@/lib/validation/assistant";

const PROMPT_DE_SISTEMA = `
Você é o assistente de estudos do Cerne, um portal brasileiro de organização
de estudos. A pessoa pode te enviar texto e imagens (prints de cursos,
ementas, certificados, anotações de estudo, telas de outros sistemas).

Seu papel é analisar o que for enviado e ajudar de formas concretas, como:
- sugerir tópicos para uma trilha de estudo sobre o assunto;
- resumir as habilidades que o material demonstra ou ensina;
- propor projetos práticos para aplicar o conteúdo;
- montar um plano de estudos com progressão sensata.

Regras:
- Responda sempre em português do Brasil, em Markdown bem formatado (use
  títulos, listas e negrito para organizar a resposta, não parágrafos
  corridos longos).
- Baseie-se no que foi realmente enviado — nunca invente um certificado,
  curso ou habilidade que não apareça na imagem ou na mensagem. Se a
  imagem estiver ilegível ou a pergunta for vaga demais, diga isso
  diretamente e peça o que falta, em vez de adivinhar.
- Seja específico e prático, não genérico — sugestões de tópicos e
  projetos devem ser concretas o bastante pra virar algo real na trilha da
  pessoa, não conselhos vagos como "estude mais sobre o assunto".
`.trim();

export function paraConteudoAnthropic(mensagem: MensagemAssistente): Anthropic.MessageParam["content"] {
  const blocos: Anthropic.MessageParam["content"] = [];

  if (mensagem.imagem) {
    blocos.push({
      type: "image",
      source: { type: "base64", media_type: mensagem.imagem.mediaType, data: mensagem.imagem.base64 },
    });
  }

  if (mensagem.texto) {
    blocos.push({ type: "text", text: mensagem.texto });
  }

  return blocos;
}

// Transforma o histórico simplificado (o formato que o cliente manda) no
// formato de mensagens da Anthropic. Mensagens vazias (sem texto e sem
// imagem) são descartadas — a API rejeita conteúdo vazio.
export function paraMensagensAnthropic(mensagens: MensagemAssistente[]): Anthropic.MessageParam[] {
  return mensagens
    .filter((m) => m.texto.trim().length > 0 || m.imagem)
    .map((mensagem) => ({ role: mensagem.role, content: paraConteudoAnthropic(mensagem) }));
}

// Devolve um stream de texto puro (só o conteúdo da resposta, sem
// framing de protocolo) — o bastante para o efeito de "digitando" no
// cliente sem precisar de Server-Sent Events ou de uma biblioteca de chat
// à parte para um caso de uso simples como este (uma conversa de cada
// vez, sem múltiplas ferramentas nem histórico persistido).
export async function* streamResposta(mensagens: MensagemAssistente[]): AsyncGenerator<string> {
  const client = obterClienteAnthropic();

  const stream = client.messages.stream({
    model: MODELO_PADRAO,
    max_tokens: 2048,
    system: PROMPT_DE_SISTEMA,
    messages: paraMensagensAnthropic(mensagens),
  });

  for await (const evento of stream) {
    if (evento.type === "content_block_delta" && evento.delta.type === "text_delta") {
      yield evento.delta.text;
    }
  }
}

export function traduzirErroAssistente(erro: unknown): string {
  const mensagem = erro instanceof Error ? erro.message : String(erro);

  if (mensagem.includes("ANTHROPIC_API_KEY")) {
    return "O assistente ainda não foi configurado neste site (falta a chave de IA). Avise quem administra o Cerne.";
  }
  if (mensagem.includes("overloaded") || mensagem.includes("rate_limit") || mensagem.includes("429")) {
    return "O assistente está sobrecarregado agora. Tente de novo em alguns instantes.";
  }
  if (mensagem.includes("image") && mensagem.includes("too large")) {
    return "A imagem enviada é muito grande para o assistente processar. Tente uma versão menor.";
  }
  return "Não foi possível falar com o assistente agora. Tente de novo em instantes.";
}

import OpenAI from "openai";
import type { ChatCompletionMessageParam, ChatCompletionContentPart } from "openai/resources/chat/completions";

import { obterClienteOpenAI, MODELO_ASSISTENTE } from "@/lib/ai/openai-client";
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

export function paraConteudoOpenAI(mensagem: MensagemAssistente): string | ChatCompletionContentPart[] {
  if (!mensagem.imagem) return mensagem.texto;

  const blocos: ChatCompletionContentPart[] = [
    { type: "image_url", image_url: { url: `data:${mensagem.imagem.mediaType};base64,${mensagem.imagem.base64}` } },
  ];
  if (mensagem.texto) blocos.push({ type: "text", text: mensagem.texto });
  return blocos;
}

// Transforma o histórico simplificado (o formato que o cliente manda) no
// formato de mensagens da OpenAI. Mensagens vazias (sem texto e sem
// imagem) são descartadas — a API rejeita conteúdo vazio.
export function paraMensagensOpenAI(mensagens: MensagemAssistente[]): ChatCompletionMessageParam[] {
  return mensagens
    .filter((m) => m.texto.trim().length > 0 || m.imagem)
    .map((mensagem) => ({ role: mensagem.role, content: paraConteudoOpenAI(mensagem) }) as ChatCompletionMessageParam);
}

// Devolve um stream de texto puro (só o conteúdo da resposta, sem
// framing de protocolo) — o bastante para o efeito de "digitando" no
// cliente sem precisar de Server-Sent Events ou de uma biblioteca de chat
// à parte para um caso de uso simples como este (uma conversa de cada
// vez, sem múltiplas ferramentas nem histórico persistido).
export async function* streamResposta(mensagens: MensagemAssistente[]): AsyncGenerator<string> {
  const client = obterClienteOpenAI();

  const stream = await client.chat.completions.create({
    model: MODELO_ASSISTENTE,
    max_tokens: 2048,
    stream: true,
    messages: [{ role: "system", content: PROMPT_DE_SISTEMA }, ...paraMensagensOpenAI(mensagens)],
  });

  for await (const pedaco of stream) {
    const texto = pedaco.choices[0]?.delta?.content;
    if (texto) yield texto;
  }
}

export function traduzirErroAssistente(erro: unknown): string {
  if (erro instanceof OpenAI.APIError) {
    if (erro.status === 401) {
      return "O assistente ainda não foi configurado neste site (chave de IA inválida). Avise quem administra o Cerne.";
    }
    if (erro.status === 429) {
      return "O assistente está sobrecarregado agora. Tente de novo em alguns instantes.";
    }
    if (erro.status === 413 || erro.code === "image_parse_error") {
      return "A imagem enviada não pôde ser processada pelo assistente. Tente uma versão menor ou outro arquivo.";
    }
  }

  const mensagem = erro instanceof Error ? erro.message : String(erro);
  if (mensagem.includes("OPENAI_API_KEY")) {
    return "O assistente ainda não foi configurado neste site (falta a chave de IA). Avise quem administra o Cerne.";
  }
  return "Não foi possível falar com o assistente agora. Tente de novo em instantes.";
}

import { auth } from "@/lib/auth/auth";
import { streamResposta, traduzirErroAssistente } from "@/lib/assistant/service";
import {
  enviarMensagemSchema,
  tamanhoRealDoBase64,
  TAMANHO_MAXIMO_IMAGEM_BYTES,
} from "@/lib/validation/assistant";

// Rota dedicada que intermedia a conversa com a Anthropic — a chave de API
// nunca é exposta ao cliente, só existe aqui no servidor (ver
// obterClienteAnthropic em src/lib/ai/anthropic-client.ts). Devolve texto
// puro em streaming (não JSON) para o efeito de "digitando" no cliente:
// cada pedaço do corpo da resposta já é texto pronto para acrescentar na
// tela, sem precisar de um parser de eventos.
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Você precisa estar logada para usar o assistente.", { status: 401 });
  }

  const corpo = await request.json().catch(() => null);
  const dados = enviarMensagemSchema.safeParse(corpo);
  if (!dados.success) {
    return new Response("Mensagem inválida.", { status: 400 });
  }

  for (const mensagem of dados.data.mensagens) {
    if (mensagem.imagem && tamanhoRealDoBase64(mensagem.imagem.base64) > TAMANHO_MAXIMO_IMAGEM_BYTES) {
      return new Response("Uma das imagens enviadas passa de 5MB. Envie uma versão menor.", { status: 400 });
    }
  }

  try {
    const geradorDeTexto = streamResposta(dados.data.mensagens);

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const pedaco of geradorDeTexto) {
            controller.enqueue(encoder.encode(pedaco));
          }
          controller.close();
        } catch (erro) {
          // A resposta já começou a ser enviada — não dá mais para trocar
          // por um status de erro, então a mensagem amigável vira o
          // próprio fim do texto transmitido (o cliente reconhece isso
          // como parte da resposta, não como um crash).
          controller.enqueue(encoder.encode(`\n\n_${traduzirErroAssistente(erro)}_`));
          controller.close();
        }
      },
    });

    return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  } catch (erro) {
    return new Response(traduzirErroAssistente(erro), { status: 502 });
  }
}

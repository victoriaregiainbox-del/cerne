import { describe, expect, it } from "vitest";

import { paraConteudoAnthropic, paraMensagensAnthropic, traduzirErroAssistente } from "./service";
import type { MensagemAssistente } from "@/lib/validation/assistant";

describe("paraConteudoAnthropic", () => {
  it("monta um bloco de texto para mensagem só de texto", () => {
    const conteudo = paraConteudoAnthropic({ role: "user", texto: "Olá" });
    expect(conteudo).toEqual([{ type: "text", text: "Olá" }]);
  });

  it("coloca a imagem antes do texto, no formato base64 da Anthropic", () => {
    const mensagem: MensagemAssistente = {
      role: "user",
      texto: "O que você vê aqui?",
      imagem: { base64: "AAAA", mediaType: "image/png" },
    };
    const conteudo = paraConteudoAnthropic(mensagem);
    expect(conteudo).toEqual([
      { type: "image", source: { type: "base64", media_type: "image/png", data: "AAAA" } },
      { type: "text", text: "O que você vê aqui?" },
    ]);
  });

  it("permite mensagem só com imagem, sem texto", () => {
    const conteudo = paraConteudoAnthropic({ role: "user", texto: "", imagem: { base64: "BBBB", mediaType: "image/jpeg" } });
    expect(conteudo).toEqual([{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "BBBB" } }]);
  });
});

describe("paraMensagensAnthropic", () => {
  it("converte o histórico preservando a ordem e os papéis", () => {
    const historico: MensagemAssistente[] = [
      { role: "user", texto: "Primeira pergunta" },
      { role: "assistant", texto: "Primeira resposta" },
      { role: "user", texto: "Segunda pergunta" },
    ];
    const convertido = paraMensagensAnthropic(historico);
    expect(convertido.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  });

  it("descarta mensagens completamente vazias (sem texto e sem imagem)", () => {
    const historico: MensagemAssistente[] = [
      { role: "user", texto: "  " },
      { role: "user", texto: "Pergunta real" },
    ];
    expect(paraMensagensAnthropic(historico)).toHaveLength(1);
  });
});

describe("traduzirErroAssistente", () => {
  it("identifica erro de chave de API ausente", () => {
    expect(traduzirErroAssistente(new Error("ANTHROPIC_API_KEY não configurada."))).toMatch(/não foi configurado/);
  });

  it("tem uma mensagem genérica de reserva para erros desconhecidos", () => {
    expect(traduzirErroAssistente(new Error("algo bem específico e inesperado"))).toBe(
      "Não foi possível falar com o assistente agora. Tente de novo em instantes."
    );
  });
});

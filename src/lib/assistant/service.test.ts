import { describe, expect, it } from "vitest";
import OpenAI from "openai";

import { paraConteudoOpenAI, paraMensagensOpenAI, traduzirErroAssistente } from "./service";
import type { MensagemAssistente } from "@/lib/validation/assistant";

describe("paraConteudoOpenAI", () => {
  it("devolve só a string para mensagem sem imagem", () => {
    expect(paraConteudoOpenAI({ role: "user", texto: "Olá" })).toBe("Olá");
  });

  it("coloca a imagem antes do texto, como data URL da OpenAI", () => {
    const mensagem: MensagemAssistente = {
      role: "user",
      texto: "O que você vê aqui?",
      imagem: { base64: "AAAA", mediaType: "image/png" },
    };
    expect(paraConteudoOpenAI(mensagem)).toEqual([
      { type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
      { type: "text", text: "O que você vê aqui?" },
    ]);
  });

  it("permite mensagem só com imagem, sem texto", () => {
    const conteudo = paraConteudoOpenAI({ role: "user", texto: "", imagem: { base64: "BBBB", mediaType: "image/jpeg" } });
    expect(conteudo).toEqual([{ type: "image_url", image_url: { url: "data:image/jpeg;base64,BBBB" } }]);
  });
});

describe("paraMensagensOpenAI", () => {
  it("converte o histórico preservando a ordem e os papéis", () => {
    const historico: MensagemAssistente[] = [
      { role: "user", texto: "Primeira pergunta" },
      { role: "assistant", texto: "Primeira resposta" },
      { role: "user", texto: "Segunda pergunta" },
    ];
    const convertido = paraMensagensOpenAI(historico);
    expect(convertido.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  });

  it("descarta mensagens completamente vazias (sem texto e sem imagem)", () => {
    const historico: MensagemAssistente[] = [
      { role: "user", texto: "  " },
      { role: "user", texto: "Pergunta real" },
    ];
    expect(paraMensagensOpenAI(historico)).toHaveLength(1);
  });
});

describe("traduzirErroAssistente", () => {
  it("identifica erro de chave de API ausente", () => {
    expect(traduzirErroAssistente(new Error("OPENAI_API_KEY não configurada."))).toMatch(/não foi configurado/);
  });

  it("identifica chave inválida (401) via APIError da OpenAI", () => {
    const erro = new OpenAI.APIError(401, { message: "invalid api key" }, "invalid api key", undefined);
    expect(traduzirErroAssistente(erro)).toMatch(/chave de IA inválida/);
  });

  it("identifica limite de requisições (429) via APIError da OpenAI", () => {
    const erro = new OpenAI.APIError(429, { message: "rate limited" }, "rate limited", undefined);
    expect(traduzirErroAssistente(erro)).toMatch(/sobrecarregado/);
  });

  it("tem uma mensagem genérica de reserva para erros desconhecidos", () => {
    expect(traduzirErroAssistente(new Error("algo bem específico e inesperado"))).toBe(
      "Não foi possível falar com o assistente agora. Tente de novo em instantes."
    );
  });
});

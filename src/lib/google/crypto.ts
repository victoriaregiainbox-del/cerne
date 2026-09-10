import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Os tokens de acesso e de atualização do Google nunca ficam em texto puro
// no banco — só a versão cifrada. Usa AES-256-GCM: a mesma chave cifra e
// decifra, e o "tag" de autenticação garante que ninguém adulterou o valor
// guardado sem que a gente perceba ao tentar decifrar.
function obterChave(): Buffer {
  const chaveBase64 = process.env.GOOGLE_TOKEN_ENCRYPTION_KEY;
  if (!chaveBase64) {
    throw new Error(
      "GOOGLE_TOKEN_ENCRYPTION_KEY não configurada. Gere uma com `npx auth secret` e cole no .env."
    );
  }

  const chave = Buffer.from(chaveBase64, "base64");
  if (chave.length !== 32) {
    throw new Error(
      "GOOGLE_TOKEN_ENCRYPTION_KEY precisa ser uma chave de 32 bytes em base64 (gere de novo com `npx auth secret`)."
    );
  }
  return chave;
}

// Formato guardado: "iv:tag:conteúdo cifrado", tudo em base64, separado por
// ":" — simples de guardar numa única coluna de texto.
export function cifrarToken(textoPuro: string): string {
  const chave = obterChave();
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chave, iv);
  const cifrado = Buffer.concat([cifra.update(textoPuro, "utf8"), cifra.final()]);
  const tag = cifra.getAuthTag();

  return [iv.toString("base64"), tag.toString("base64"), cifrado.toString("base64")].join(":");
}

export function decifrarToken(valorCifrado: string): string {
  const chave = obterChave();
  const [ivBase64, tagBase64, conteudoBase64] = valorCifrado.split(":");
  if (!ivBase64 || !tagBase64 || !conteudoBase64) {
    throw new Error("Token cifrado em formato inesperado.");
  }

  const decifra = createDecipheriv("aes-256-gcm", chave, Buffer.from(ivBase64, "base64"));
  decifra.setAuthTag(Buffer.from(tagBase64, "base64"));

  const textoPuro = Buffer.concat([
    decifra.update(Buffer.from(conteudoBase64, "base64")),
    decifra.final(),
  ]);

  return textoPuro.toString("utf8");
}

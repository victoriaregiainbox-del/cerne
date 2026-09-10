import Image from "next/image";

import { CodeBlock } from "@/components/ui/code-block";

interface FlashcardFaceProps {
  tipo: "BASICO" | "CLOZE" | "IMAGEM" | "CODIGO";
  frente: string;
  verso: string;
  linguagemCodigo?: string | null;
  urlImagem?: string | null;
  ladoMostrado: "frente" | "verso";
}

// Sabe renderizar cada um dos 4 tipos de flashcard nos dois lados —
// reaproveitado tanto na tela do baralho quanto na fila de revisão, pra
// não ter duas implementações do mesmo jeito de mostrar um cartão.
export function FlashcardFace({ tipo, frente, verso, linguagemCodigo, urlImagem, ladoMostrado }: FlashcardFaceProps) {
  if (tipo === "CODIGO") {
    const conteudo = ladoMostrado === "frente" ? frente : verso;
    return <CodeBlock codigo={conteudo} linguagem={linguagemCodigo ?? undefined} />;
  }

  if (tipo === "CLOZE") {
    if (ladoMostrado === "frente") {
      return <p className="text-fg">{frente.replace(/_{2,}/, "▁▁▁▁▁▁")}</p>;
    }
    return (
      <p className="text-fg">
        {frente.split(/_{2,}/).map((parte, indice, array) => (
          <span key={indice}>
            {parte}
            {indice < array.length - 1 ? (
              <strong className="text-primary underline decoration-2 underline-offset-2">{verso}</strong>
            ) : null}
          </span>
        ))}
      </p>
    );
  }

  if (tipo === "IMAGEM") {
    return (
      <div className="space-y-3">
        {urlImagem ? (
          <div className="relative mx-auto h-48 w-full max-w-sm overflow-hidden rounded-lg border border-border">
            <Image src={urlImagem} alt="" fill className="object-contain" unoptimized />
          </div>
        ) : null}
        <p className="text-fg">{ladoMostrado === "frente" ? frente : verso}</p>
      </div>
    );
  }

  return <p className="text-fg">{ladoMostrado === "frente" ? frente : verso}</p>;
}

"use client";

import { useEffect, useState } from "react";

import {
  deteccaoEstaPronta,
  ehPalavraProvavelmenteInglesSync,
  aoFicarPronto,
  prepararDeteccaoDeIdioma,
} from "@/lib/translation/deteccao-idioma";

const REGEX_TOKEN = /([A-Za-zÀ-ÖØ-öø-ÿ']+)/g;
const REGEX_PALAVRA_INTEIRA = /^[A-Za-zÀ-ÖØ-öø-ÿ']+$/;

// Envolve palavras em inglês reconhecidas dentro de um texto simples (não
// vindo do editor Tiptap) com o mesmo marcador usado nas anotações, para que
// o balão de tradução (TraducaoGlobalProvider) funcione em qualquer lugar do
// portal que use este componente para exibir texto — conteúdos, materiais,
// enunciados de questões etc.
export function TextoComTraducao({ texto, className }: { texto: string; className?: string }) {
  const [pronto, setPronto] = useState(deteccaoEstaPronta());

  useEffect(() => {
    prepararDeteccaoDeIdioma();
    if (!pronto) aoFicarPronto(() => setPronto(true));
  }, [pronto]);

  const partes = texto.split(REGEX_TOKEN);

  return (
    <span className={className}>
      {partes.map((parte, indice) => {
        if (!parte) return null;
        const ehTraduzivel =
          pronto &&
          REGEX_PALAVRA_INTEIRA.test(parte) &&
          parte.length >= 2 &&
          ehPalavraProvavelmenteInglesSync(parte);

        if (!ehTraduzivel) return <span key={indice}>{parte}</span>;

        return (
          <span
            key={indice}
            className="cerne-palavra-traduzivel"
            data-cerne-traduzir={parte}
            data-cerne-origem="en"
            tabIndex={0}
            role="button"
          >
            {parte}
          </span>
        );
      })}
    </span>
  );
}

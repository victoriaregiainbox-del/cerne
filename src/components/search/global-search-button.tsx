"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Search,
  Loader2,
  Route,
  BookOpen,
  StickyNote,
  Paperclip,
  Layers,
  HelpCircle,
} from "lucide-react";

import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { buscarGlobalAction } from "@/lib/search/actions";
import type { ResultadoBuscaGlobal, TrechoDestacado } from "@/lib/search/service";

const ATRASO_DEBOUNCE_MS = 300;
const TAMANHO_MINIMO_TERMO = 2;

const RESULTADO_VAZIO: ResultadoBuscaGlobal = {
  trilhas: [],
  topicos: [],
  anotacoes: [],
  materiais: [],
  flashcards: [],
  questoes: [],
};

function Trecho({ trecho }: { trecho: TrechoDestacado }) {
  if (!trecho.trecho) {
    return <span className="text-fg-muted">{trecho.antes}</span>;
  }
  return (
    <span className="text-fg-muted">
      {trecho.antes}
      <mark className="rounded-sm bg-primary-soft-bg px-0.5 text-primary-soft-fg">{trecho.trecho}</mark>
      {trecho.depois}
    </span>
  );
}

function GrupoResultado({
  titulo,
  icone,
  children,
}: {
  titulo: string;
  icone: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-fg-subtle">
        <span className="[&_svg]:h-3.5 [&_svg]:w-3.5">{icone}</span>
        {titulo}
      </div>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

function ItemResultado({
  href,
  titulo,
  subtitulo,
  trecho,
  onSelecionar,
}: {
  href: string | null;
  titulo: string;
  subtitulo?: string;
  trecho: TrechoDestacado;
  onSelecionar: (href: string) => void;
}) {
  const conteudo = (
    <div className="rounded-lg px-2.5 py-2 text-sm hover:bg-bg-subtle">
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate font-medium text-fg">{titulo}</p>
        {subtitulo ? <p className="shrink-0 text-xs text-fg-subtle">{subtitulo}</p> : null}
      </div>
      <p className="truncate text-xs">
        <Trecho trecho={trecho} />
      </p>
    </div>
  );

  if (!href) {
    return <li className="cursor-default opacity-70">{conteudo}</li>;
  }

  return (
    <li>
      <button type="button" className="block w-full text-left" onClick={() => onSelecionar(href)}>
        {conteudo}
      </button>
    </li>
  );
}

export function GlobalSearchButton() {
  const { status } = useSession();
  const router = useRouter();

  const [aberto, setAberto] = useState(false);
  const [valor, setValor] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoBuscaGlobal>(RESULTADO_VAZIO);
  const idBuscaAtual = useRef(0);

  // Atalho de teclado (Ctrl/Cmd+K) para abrir a busca de qualquer lugar do
  // portal — convenção comum de paleta de comando, complementar ao botão.
  useEffect(() => {
    if (status !== "authenticated") return;
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key.toLowerCase() === "k" && (evento.metaKey || evento.ctrlKey)) {
        evento.preventDefault();
        setAberto(true);
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [status]);

  // Digitar abaixo do mínimo é tratado direto no evento (não num efeito): é
  // uma resposta imediata à ação da pessoa, não uma sincronização com um
  // sistema externo, então não precisa de useEffect para isso.
  function aoDigitar(novoValor: string) {
    setValor(novoValor);
    if (novoValor.trim().length < TAMANHO_MINIMO_TERMO) {
      idBuscaAtual.current += 1;
      setResultado(RESULTADO_VAZIO);
      setCarregando(false);
    }
  }

  // Busca com debounce: só chama o servidor 300ms depois da última tecla, e
  // descarta respostas antigas que voltem fora de ordem. O estado de
  // "carregando" só é ligado dentro do callback do timer (quando a busca de
  // verdade começa), não de forma síncrona no corpo do efeito — antes disso
  // é só espera do debounce, não busca em andamento.
  useEffect(() => {
    const termo = valor.trim();
    if (termo.length < TAMANHO_MINIMO_TERMO) return;

    const idDestaBusca = ++idBuscaAtual.current;

    const temporizador = setTimeout(async () => {
      setCarregando(true);
      try {
        const dados = await buscarGlobalAction(termo);
        if (idBuscaAtual.current === idDestaBusca) {
          setResultado(dados);
        }
      } catch {
        if (idBuscaAtual.current === idDestaBusca) {
          setResultado(RESULTADO_VAZIO);
        }
      } finally {
        if (idBuscaAtual.current === idDestaBusca) {
          setCarregando(false);
        }
      }
    }, ATRASO_DEBOUNCE_MS);

    return () => clearTimeout(temporizador);
  }, [valor]);

  if (status !== "authenticated") return null;

  function aoMudarAberto(novoAberto: boolean) {
    setAberto(novoAberto);
    if (!novoAberto) {
      setValor("");
      setResultado(RESULTADO_VAZIO);
      setCarregando(false);
    }
  }

  function irPara(href: string) {
    aoMudarAberto(false);
    router.push(href);
  }

  const termoAtual = valor.trim();
  const totalResultados =
    resultado.trilhas.length +
    resultado.topicos.length +
    resultado.anotacoes.length +
    resultado.materiais.length +
    resultado.flashcards.length +
    resultado.questoes.length;

  return (
    <Dialog open={aberto} onOpenChange={aoMudarAberto}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="rounded-md p-2.5 text-fg-muted hover:bg-bg-subtle hover:text-fg lg:p-1.5"
          aria-label="Buscar em todo o portal"
          title="Buscar (Ctrl+K)"
        >
          <Search className="h-4 w-4" />
        </button>
      </DialogTrigger>

      <DialogContent titulo="Busca global" className="max-w-xl" classNameConteudo="p-0 sm:p-0">
        <div className="border-b border-border p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
            <Input
              autoFocus
              value={valor}
              onChange={(evento) => aoDigitar(evento.target.value)}
              placeholder="Buscar trilhas, tópicos, anotações, materiais, flashcards, questões..."
              className="pl-9"
              aria-label="Termo de busca"
            />
          </div>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-4">
          {termoAtual.length < TAMANHO_MINIMO_TERMO ? (
            <p className="py-6 text-center text-sm text-fg-subtle">
              Digite pelo menos 2 letras para buscar.
            </p>
          ) : carregando ? (
            <p className="flex items-center justify-center gap-2 py-6 text-sm text-fg-subtle">
              <Loader2 className="h-4 w-4 animate-spin" /> Buscando...
            </p>
          ) : totalResultados === 0 ? (
            <p className="py-6 text-center text-sm text-fg-subtle">
              Nenhum resultado para &quot;{termoAtual}&quot;.
            </p>
          ) : (
            <>
              {resultado.trilhas.length > 0 ? (
                <GrupoResultado titulo="Trilhas" icone={<Route />}>
                  {resultado.trilhas.map((trilha) => (
                    <ItemResultado
                      key={trilha.id}
                      href={`/trilhas/${trilha.id}`}
                      titulo={trilha.titulo}
                      trecho={trilha.snippet}
                      onSelecionar={irPara}
                    />
                  ))}
                </GrupoResultado>
              ) : null}

              {resultado.topicos.length > 0 ? (
                <GrupoResultado titulo="Tópicos" icone={<BookOpen />}>
                  {resultado.topicos.map((topico) => (
                    <ItemResultado
                      key={topico.id}
                      href={`/trilhas/${topico.trackId}?foco=${topico.id}`}
                      titulo={topico.titulo}
                      subtitulo={topico.trackTitulo}
                      trecho={topico.snippet}
                      onSelecionar={irPara}
                    />
                  ))}
                </GrupoResultado>
              ) : null}

              {resultado.anotacoes.length > 0 ? (
                <GrupoResultado titulo="Anotações" icone={<StickyNote />}>
                  {resultado.anotacoes.map((anotacao) => (
                    <ItemResultado
                      key={anotacao.id}
                      href={`/anotacoes/${anotacao.id}`}
                      titulo={anotacao.titulo}
                      subtitulo={anotacao.trackTitulo ?? undefined}
                      trecho={anotacao.snippet}
                      onSelecionar={irPara}
                    />
                  ))}
                </GrupoResultado>
              ) : null}

              {resultado.materiais.length > 0 ? (
                <GrupoResultado titulo="Materiais" icone={<Paperclip />}>
                  {resultado.materiais.map((material) => (
                    <ItemResultado
                      key={material.id}
                      href={`/trilhas/${material.trackId}/materiais`}
                      titulo={material.titulo}
                      subtitulo={material.trackTitulo}
                      trecho={material.snippet}
                      onSelecionar={irPara}
                    />
                  ))}
                </GrupoResultado>
              ) : null}

              {resultado.flashcards.length > 0 ? (
                <GrupoResultado titulo="Flashcards" icone={<Layers />}>
                  {resultado.flashcards.map((flashcard) => (
                    <ItemResultado
                      key={flashcard.id}
                      href={`/trilhas/${flashcard.trackId}/flashcards/${flashcard.deckId}`}
                      titulo={flashcard.deckTitulo}
                      subtitulo={flashcard.trackTitulo}
                      trecho={flashcard.snippet}
                      onSelecionar={irPara}
                    />
                  ))}
                </GrupoResultado>
              ) : null}

              {resultado.questoes.length > 0 ? (
                <GrupoResultado titulo="Questões" icone={<HelpCircle />}>
                  {resultado.questoes.map((questao) => (
                    <ItemResultado
                      key={questao.id}
                      href={`/trilhas/${questao.trackId}/questoes`}
                      titulo="Questão"
                      subtitulo={questao.trackTitulo}
                      trecho={questao.snippet}
                      onSelecionar={irPara}
                    />
                  ))}
                </GrupoResultado>
              ) : null}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

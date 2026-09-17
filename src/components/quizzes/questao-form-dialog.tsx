"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label, HelperText, ErrorText } from "@/components/ui/input";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { criarQuestaoAction, atualizarQuestaoAction } from "@/lib/quizzes/actions";
import { ROTULO_DIFICULDADE, type OpcaoQuestao, type OpcoesAssociacao } from "./rotulos";

type TipoQuestao = "MULTIPLA_ESCOLHA" | "VERDADEIRO_FALSO" | "RESPOSTA_CURTA" | "ASSOCIACAO";
const DIFICULDADES = ["INTRODUTORIO", "BASICO", "INTERMEDIARIO", "AVANCADO", "ESPECIALISTA"] as const;

function gerarId(): string {
  return Math.random().toString(36).slice(2, 8);
}

interface QuestaoExistente {
  id: string;
  moduleId: string | null;
  type: string;
  statement: string;
  options: unknown;
  correctAnswer: unknown;
  explanation: string | null;
  difficulty: string;
}

interface QuestaoFormDialogProps {
  trackId: string;
  modulos: { id: string; title: string }[];
  questaoExistente?: QuestaoExistente;
  trigger: React.ReactNode;
}

function estadoInicial(questaoExistente?: QuestaoExistente) {
  if (!questaoExistente) {
    return {
      tipo: "MULTIPLA_ESCOLHA" as TipoQuestao,
      moduleId: "",
      enunciado: "",
      dificuldade: "BASICO",
      explicacao: "",
      opcoes: [
        { id: gerarId(), texto: "" },
        { id: gerarId(), texto: "" },
      ] as OpcaoQuestao[],
      opcaoCorretaId: "",
      respostaVerdadeiroFalso: true,
      respostaTexto: "",
      paresEsquerda: [
        { id: gerarId(), texto: "" },
        { id: gerarId(), texto: "" },
      ] as OpcaoQuestao[],
      paresDireita: [
        { id: gerarId(), texto: "" },
        { id: gerarId(), texto: "" },
      ] as OpcaoQuestao[],
      paresCorretos: {} as Record<string, string>,
    };
  }

  const tipo = questaoExistente.type as TipoQuestao;
  const opcoesAssociacao = tipo === "ASSOCIACAO" ? (questaoExistente.options as OpcoesAssociacao | null) : null;
  const opcoesMultiplaEscolha = tipo === "MULTIPLA_ESCOLHA" ? (questaoExistente.options as OpcaoQuestao[] | null) : null;

  return {
    tipo,
    moduleId: questaoExistente.moduleId ?? "",
    enunciado: questaoExistente.statement,
    dificuldade: questaoExistente.difficulty,
    explicacao: questaoExistente.explanation ?? "",
    opcoes: opcoesMultiplaEscolha?.length
      ? opcoesMultiplaEscolha
      : [
          { id: gerarId(), texto: "" },
          { id: gerarId(), texto: "" },
        ],
    opcaoCorretaId: tipo === "MULTIPLA_ESCOLHA" ? String(questaoExistente.correctAnswer ?? "") : "",
    respostaVerdadeiroFalso: tipo === "VERDADEIRO_FALSO" ? Boolean(questaoExistente.correctAnswer) : true,
    respostaTexto: tipo === "RESPOSTA_CURTA" ? String(questaoExistente.correctAnswer ?? "") : "",
    paresEsquerda: opcoesAssociacao?.esquerda?.length
      ? opcoesAssociacao.esquerda
      : [
          { id: gerarId(), texto: "" },
          { id: gerarId(), texto: "" },
        ],
    paresDireita: opcoesAssociacao?.direita?.length
      ? opcoesAssociacao.direita
      : [
          { id: gerarId(), texto: "" },
          { id: gerarId(), texto: "" },
        ],
    paresCorretos:
      tipo === "ASSOCIACAO" && questaoExistente.correctAnswer && typeof questaoExistente.correctAnswer === "object"
        ? (questaoExistente.correctAnswer as Record<string, string>)
        : {},
  };
}

export function QuestaoFormDialog({ trackId, modulos, questaoExistente, trigger }: QuestaoFormDialogProps) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [estado, setEstado] = useState(() => estadoInicial(questaoExistente));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function reiniciar() {
    setEstado(estadoInicial(questaoExistente));
    setErro(null);
  }

  async function salvar() {
    setErro(null);
    if (!estado.enunciado.trim()) {
      setErro("Escreva o enunciado da questão.");
      return;
    }

    const payload = {
      moduleId: estado.moduleId || undefined,
      tipo: estado.tipo,
      enunciado: estado.enunciado.trim(),
      dificuldade: estado.dificuldade as (typeof DIFICULDADES)[number],
      explicacao: estado.explicacao.trim() || undefined,
      opcoes: estado.tipo === "MULTIPLA_ESCOLHA" ? estado.opcoes.filter((o) => o.texto.trim()) : undefined,
      opcaoCorretaId: estado.tipo === "MULTIPLA_ESCOLHA" ? estado.opcaoCorretaId : undefined,
      respostaVerdadeiroFalso: estado.tipo === "VERDADEIRO_FALSO" ? estado.respostaVerdadeiroFalso : undefined,
      respostaTexto: estado.tipo === "RESPOSTA_CURTA" ? estado.respostaTexto.trim() : undefined,
      paresEsquerda: estado.tipo === "ASSOCIACAO" ? estado.paresEsquerda.filter((p) => p.texto.trim()) : undefined,
      paresDireita: estado.tipo === "ASSOCIACAO" ? estado.paresDireita.filter((p) => p.texto.trim()) : undefined,
      paresCorretos: estado.tipo === "ASSOCIACAO" ? estado.paresCorretos : undefined,
    };

    setSalvando(true);
    try {
      if (questaoExistente) {
        await atualizarQuestaoAction(trackId, questaoExistente.id, payload);
      } else {
        await criarQuestaoAction(trackId, payload);
      }
      setAberto(false);
      reiniciar();
      router.refresh();
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível salvar a questão.");
    } finally {
      setSalvando(false);
    }
  }

  function atualizarOpcao(lista: "opcoes" | "paresEsquerda" | "paresDireita", id: string, texto: string) {
    setEstado((atual) => ({
      ...atual,
      [lista]: atual[lista].map((item) => (item.id === id ? { ...item, texto } : item)),
    }));
  }

  function adicionarOpcao(lista: "opcoes" | "paresEsquerda" | "paresDireita") {
    setEstado((atual) => ({ ...atual, [lista]: [...atual[lista], { id: gerarId(), texto: "" }] }));
  }

  function removerOpcao(lista: "opcoes" | "paresEsquerda" | "paresDireita", id: string) {
    setEstado((atual) => ({ ...atual, [lista]: atual[lista].filter((item) => item.id !== id) }));
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(valor) => {
        setAberto(valor);
        if (!valor) reiniciar();
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent titulo={questaoExistente ? "Editar questão" : "Nova questão"}>
        <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <Tabs
            value={estado.tipo}
            onValueChange={(tipo) => setEstado((atual) => ({ ...atual, tipo: tipo as TipoQuestao }))}
          >
            <TabsList>
              <TabsTrigger value="MULTIPLA_ESCOLHA">Múltipla escolha</TabsTrigger>
              <TabsTrigger value="VERDADEIRO_FALSO">V ou F</TabsTrigger>
              <TabsTrigger value="RESPOSTA_CURTA">Resposta curta</TabsTrigger>
              <TabsTrigger value="ASSOCIACAO">Associação</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-1.5">
            <Label htmlFor="enunciado-questao">Enunciado</Label>
            <textarea
              id="enunciado-questao"
              value={estado.enunciado}
              onChange={(event) => setEstado((atual) => ({ ...atual, enunciado: event.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="modulo-questao">Módulo (opcional)</Label>
              <Select
                value={estado.moduleId || SELECT_VAZIO}
                onValueChange={(valor) =>
                  setEstado((atual) => ({ ...atual, moduleId: valor === SELECT_VAZIO ? "" : valor }))
                }
              >
                <SelectTrigger id="modulo-questao">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_VAZIO}>Nenhum módulo específico</SelectItem>
                  {modulos.map((modulo) => (
                    <SelectItem key={modulo.id} value={modulo.id}>
                      {modulo.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dificuldade-questao">Dificuldade</Label>
              <Select
                value={estado.dificuldade}
                onValueChange={(valor) => setEstado((atual) => ({ ...atual, dificuldade: valor }))}
              >
                <SelectTrigger id="dificuldade-questao">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFICULDADES.map((dificuldade) => (
                    <SelectItem key={dificuldade} value={dificuldade}>
                      {ROTULO_DIFICULDADE[dificuldade]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {estado.tipo === "MULTIPLA_ESCOLHA" ? (
            <div className="space-y-2">
              <Label>Alternativas (marque a correta)</Label>
              {estado.opcoes.map((opcao) => (
                <div key={opcao.id} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="opcao-correta"
                    checked={estado.opcaoCorretaId === opcao.id}
                    onChange={() => setEstado((atual) => ({ ...atual, opcaoCorretaId: opcao.id }))}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <Input
                    value={opcao.texto}
                    onChange={(event) => atualizarOpcao("opcoes", opcao.id, event.target.value)}
                    placeholder="Texto da alternativa"
                  />
                  <button
                    type="button"
                    onClick={() => removerOpcao("opcoes", opcao.id)}
                    className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                    aria-label="Remover alternativa"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button variante="fantasma" tamanho="sm" onClick={() => adicionarOpcao("opcoes")}>
                <Plus className="h-4 w-4" /> Adicionar alternativa
              </Button>
            </div>
          ) : null}

          {estado.tipo === "VERDADEIRO_FALSO" ? (
            <div className="space-y-1.5">
              <Label>Resposta correta</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 text-sm text-fg">
                  <input
                    type="radio"
                    name="v-ou-f"
                    checked={estado.respostaVerdadeiroFalso === true}
                    onChange={() => setEstado((atual) => ({ ...atual, respostaVerdadeiroFalso: true }))}
                  />
                  Verdadeiro
                </label>
                <label className="flex items-center gap-1.5 text-sm text-fg">
                  <input
                    type="radio"
                    name="v-ou-f"
                    checked={estado.respostaVerdadeiroFalso === false}
                    onChange={() => setEstado((atual) => ({ ...atual, respostaVerdadeiroFalso: false }))}
                  />
                  Falso
                </label>
              </div>
            </div>
          ) : null}

          {estado.tipo === "RESPOSTA_CURTA" ? (
            <div className="space-y-1.5">
              <Label htmlFor="resposta-curta">Resposta esperada</Label>
              <Input
                id="resposta-curta"
                value={estado.respostaTexto}
                onChange={(event) => setEstado((atual) => ({ ...atual, respostaTexto: event.target.value }))}
              />
              <HelperText>A correção ignora acentos, maiúsculas e espaços extras.</HelperText>
            </div>
          ) : null}

          {estado.tipo === "ASSOCIACAO" ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Itens da esquerda</Label>
                  {estado.paresEsquerda.map((item) => (
                    <div key={item.id} className="flex items-center gap-1.5">
                      <Input
                        value={item.texto}
                        onChange={(event) => atualizarOpcao("paresEsquerda", item.id, event.target.value)}
                        placeholder="Item"
                      />
                      <button
                        type="button"
                        onClick={() => removerOpcao("paresEsquerda", item.id)}
                        className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                        aria-label="Remover item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <Button variante="fantasma" tamanho="sm" onClick={() => adicionarOpcao("paresEsquerda")}>
                    <Plus className="h-4 w-4" /> Adicionar item
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label>Itens da direita</Label>
                  {estado.paresDireita.map((item) => (
                    <div key={item.id} className="flex items-center gap-1.5">
                      <Input
                        value={item.texto}
                        onChange={(event) => atualizarOpcao("paresDireita", item.id, event.target.value)}
                        placeholder="Item"
                      />
                      <button
                        type="button"
                        onClick={() => removerOpcao("paresDireita", item.id)}
                        className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                        aria-label="Remover item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <Button variante="fantasma" tamanho="sm" onClick={() => adicionarOpcao("paresDireita")}>
                    <Plus className="h-4 w-4" /> Adicionar item
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Pares corretos</Label>
                {estado.paresEsquerda
                  .filter((item) => item.texto.trim())
                  .map((item) => (
                    <div key={item.id} className="flex items-center gap-2 text-sm">
                      <span className="w-1/2 truncate text-fg">{item.texto}</span>
                      <Select
                        value={estado.paresCorretos[item.id] || SELECT_VAZIO}
                        onValueChange={(valor) =>
                          setEstado((atual) => ({
                            ...atual,
                            paresCorretos: { ...atual.paresCorretos, [item.id]: valor === SELECT_VAZIO ? "" : valor },
                          }))
                        }
                      >
                        <SelectTrigger className="w-1/2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={SELECT_VAZIO}>Combina com...</SelectItem>
                          {estado.paresDireita
                            .filter((direita) => direita.texto.trim())
                            .map((direita) => (
                              <SelectItem key={direita.id} value={direita.id}>
                                {direita.texto}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="explicacao-questao">Gabarito comentado (opcional)</Label>
            <textarea
              id="explicacao-questao"
              value={estado.explicacao}
              onChange={(event) => setEstado((atual) => ({ ...atual, explicacao: event.target.value }))}
              rows={2}
              className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
            />
          </div>

          {erro ? <ErrorText>{erro}</ErrorText> : null}

          <div className="flex justify-end gap-2">
            <Button variante="secundaria" onClick={() => setAberto(false)} disabled={salvando}>
              Cancelar
            </Button>
            <Button onClick={salvar} disabled={salvando}>
              {salvando ? "Salvando..." : questaoExistente ? "Salvar alterações" : "Criar questão"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

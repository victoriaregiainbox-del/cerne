import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, Selection } from "@tiptap/pm/state";
import { DOMParser as PMDOMParser, Fragment, Slice, type Node as PMNode, type Schema } from "@tiptap/pm/model";

import {
  converterTextoEmQuestoes,
  removerLetraDaOpcao,
  type BlocoDoEnunciado,
} from "@/lib/notes/questoes-texto";

// Colar uma questão de múltipla escolha copiada de uma página de curso (ex.:
// Canvas) e receber, na anotação, o bloco de questão pronto — enunciado,
// trecho de código e alternativas com bolinhas — em vez de um monte de texto
// solto. Tenta primeiro o HTML da área de transferência (que traz as bolinhas
// de seleção e o código em <pre>) e, se não achar nada, o texto puro.

const REGEX_TITULO = /^Pergunta\s+\d+\b/i;
const REGEX_PONTOS = /^(\d+(?:[.,]\d+)?)\s*pts?\.?$/i;

const normalizar = (texto: string) => texto.replace(/\s+/g, " ").trim();

function linguagemDoCodigo(codigo: string): string {
  return /[{};]|=>|\bfunction\b|\bconst\b|\bconsole\./.test(codigo) ? "javascript" : "python";
}

function blocoDeCodigo(schema: Schema, codigo: string): PMNode {
  return schema.nodes.codeMirrorBlock.create({ code: codigo, language: linguagemDoCodigo(codigo) });
}

function paragrafoDeLinhas(schema: Schema, linhas: string[]): PMNode {
  const filhos: PMNode[] = [];
  linhas.forEach((linha, indice) => {
    if (indice > 0) filhos.push(schema.nodes.hardBreak.create());
    const texto = linha.trim();
    if (texto) filhos.push(schema.text(texto));
  });
  return schema.nodes.paragraph.create(null, filhos);
}

function noDeQuestao(
  schema: Schema,
  dados: { titulo: string; pontos: string; opcoes: string[]; correta: number | null },
  enunciado: PMNode[]
): PMNode {
  const conteudo = enunciado.length > 0 ? enunciado : [schema.nodes.paragraph.create()];
  return schema.nodes.questaoMultiplaEscolha.create(dados, conteudo);
}

function blocoDoEnunciadoParaNo(schema: Schema, bloco: BlocoDoEnunciado): PMNode {
  if (bloco.tipo === "codigo") return blocoDeCodigo(schema, bloco.linhas.join("\n"));
  return paragrafoDeLinhas(schema, bloco.linhas);
}

export function questoesDoTexto(texto: string, schema: Schema): PMNode[] {
  return converterTextoEmQuestoes(texto).map((questao) =>
    noDeQuestao(
      schema,
      { titulo: questao.titulo, pontos: questao.pontos, opcoes: questao.opcoes, correta: null },
      questao.enunciado.map((bloco) => blocoDoEnunciadoParaNo(schema, bloco))
    )
  );
}

// ---------------------------------------------------------------------
// HTML
// ---------------------------------------------------------------------

function ancestralComum(elementos: Element[]): Element {
  let atual: Element | null = elementos[0];
  while (atual && !elementos.every((elemento) => atual!.contains(elemento))) atual = atual.parentElement;
  return atual ?? elementos[0];
}

// Texto que vem logo depois de uma bolinha, até a próxima bolinha ou quebra de
// linha — para páginas que põem todas as alternativas soltas no mesmo bloco.
function textoDepoisDoRadio(radio: Element): string {
  let texto = "";
  let no: ChildNode | null = radio.nextSibling;
  while (no) {
    if (no.nodeType === 1) {
      const elemento = no as Element;
      if (elemento.tagName === "BR" || elemento.matches('input[type="radio"]') || elemento.querySelector('input[type="radio"]')) break;
      texto += elemento.textContent ?? "";
    } else if (no.nodeType === 3) {
      texto += no.textContent ?? "";
    }
    no = no.nextSibling;
  }
  return normalizar(texto);
}

function agruparRadios(radios: HTMLInputElement[]): HTMLInputElement[][] {
  const grupos = new Map<unknown, HTMLInputElement[]>();
  for (const radio of radios) {
    const chave = radio.name || radio.closest("ul, ol, fieldset, table, .answers") || "sem-grupo";
    const grupo = grupos.get(chave) ?? [];
    grupo.push(radio);
    grupos.set(chave, grupo);
  }
  return Array.from(grupos.values()).filter((grupo) => grupo.length >= 2);
}

const SELETOR_DE_LINHA = ".answer, .answer_row, li, tr, label";

function questaoDoGrupo(grupo: HTMLInputElement[], todosOsRadios: HTMLInputElement[], schema: Schema): PMNode | null {
  const linhas = grupo.map((radio) => radio.closest(SELETOR_DE_LINHA) ?? radio.parentElement ?? radio);
  const linhasDistintas = new Set(linhas).size === linhas.length;

  const opcoes = grupo.map((radio, indice) => {
    let texto = linhasDistintas ? normalizar(linhas[indice].textContent ?? "") : textoDepoisDoRadio(radio);
    if (!texto && radio.id) {
      const rotulo = radio.ownerDocument.querySelector(`label[for="${CSS.escape(radio.id)}"]`);
      texto = normalizar(rotulo?.textContent ?? "");
    }
    return removerLetraDaOpcao(texto);
  });
  if (opcoes.some((opcao) => !opcao)) return null;

  const correta = linhasDistintas
    ? linhas.findIndex((linha) => linha.matches(".correct_answer") || Boolean(linha.querySelector(".correct_answer")))
    : -1;

  // Sobe do bloco das alternativas até o "cartão" da pergunta: o maior
  // ancestral que ainda não contém bolinhas de OUTRA pergunta.
  const areaDasOpcoes = ancestralComum(linhasDistintas ? linhas : grupo);
  let container: Element = areaDasOpcoes;
  while (container.parentElement) {
    const pai: Element = container.parentElement;
    if (pai.tagName === "BODY" || pai.tagName === "HTML") break;
    const radiosNoPai = todosOsRadios.filter((radio) => pai.contains(radio));
    if (radiosNoPai.length > grupo.length) break;
    container = pai;
  }

  const marcados: Element[] = [];
  if (areaDasOpcoes !== container && !areaDasOpcoes.contains(container)) marcados.push(areaDasOpcoes);
  else if (linhasDistintas) marcados.push(...linhas.filter((linha) => linha !== container));

  const elementoDoNome = container.querySelector('.question_name, [class*="question_name"], .header .name');
  const elementoDosPontos = container.querySelector('.question_points, [class*="question_points"], .header .points, .points');
  let titulo = normalizar(elementoDoNome?.textContent ?? "");
  let pontos = normalizar(elementoDosPontos?.textContent ?? "");
  if (elementoDoNome) marcados.push(elementoDoNome.closest(".header") ?? elementoDoNome);
  if (elementoDosPontos) marcados.push(elementoDosPontos);

  const textoDoContainer = normalizar(container.textContent ?? "");
  if (!titulo) titulo = textoDoContainer.match(/Pergunta\s+\d+/i)?.[0] ?? "Pergunta";
  if (!pontos) pontos = textoDoContainer.match(/\b\d+(?:[.,]\d+)?\s*pts?\b/i)?.[0] ?? "";

  marcados.forEach((elemento) => elemento.setAttribute("data-cerne-remover", ""));
  const copia = container.cloneNode(true) as Element;
  copia.querySelectorAll("[data-cerne-remover], script, style, input, button, select, textarea, svg, noscript").forEach((el) => el.remove());

  const documento = PMDOMParser.fromSchema(schema).parse(copia);
  let blocos: PMNode[] = [];
  documento.forEach((no) => blocos.push(no));

  // Cabeçalho que não veio marcado por classe (ficou como texto solto no
  // começo): tira os parágrafos que repetem "Pergunta N" ou "N pts".
  const ehRepeticaoDoCabecalho = (no: PMNode) => {
    if (no.type.name !== "paragraph") return false;
    const texto = normalizar(no.textContent);
    return texto === "" || (REGEX_TITULO.test(texto) && texto.length <= titulo.length + 2) || REGEX_PONTOS.test(texto);
  };
  while (blocos.length > 0 && ehRepeticaoDoCabecalho(blocos[0])) blocos = blocos.slice(1);
  while (blocos.length > 0 && normalizar(blocos[blocos.length - 1].textContent) === "" && blocos[blocos.length - 1].type.name === "paragraph") {
    blocos = blocos.slice(0, -1);
  }

  blocos = blocos.map((no) => (no.type.name === "codeBlock" ? blocoDeCodigo(schema, no.textContent) : no));

  return noDeQuestao(schema, { titulo, pontos, opcoes, correta: correta >= 0 ? correta : null }, blocos);
}

export function questoesDoHtml(html: string, schema: Schema): PMNode[] {
  const documento = new window.DOMParser().parseFromString(html, "text/html");
  const radios = Array.from(documento.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  if (radios.length < 2) return [];

  const questoes: PMNode[] = [];
  for (const grupo of agruparRadios(radios)) {
    const questao = questaoDoGrupo(grupo, radios, schema);
    if (questao) questoes.push(questao);
  }
  return questoes;
}

// ---------------------------------------------------------------------
// Extensão do editor
// ---------------------------------------------------------------------

export const ColarQuestao = Extension.create({
  name: "colarQuestao",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("colarQuestao"),
        props: {
          handlePaste(view, event) {
            const dados = event.clipboardData;
            if (!dados) return false;
            const { schema, selection } = view.state;
            if (!schema.nodes.questaoMultiplaEscolha) return false;

            // Se o cursor está dentro de uma pergunta (acontece logo depois de
            // colar a anterior), a nova entra DEPOIS dela — nunca aninhada.
            let nivelDaPergunta = 0;
            for (let nivel = selection.$from.depth; nivel > 0; nivel -= 1) {
              if (selection.$from.node(nivel).type.name === "questaoMultiplaEscolha") {
                nivelDaPergunta = nivel;
                break;
              }
            }

            const html = dados.getData("text/html");
            const texto = dados.getData("text/plain");

            let nos: PMNode[] = [];
            if (html) {
              try {
                nos = questoesDoHtml(html, schema);
              } catch {
                nos = [];
              }
            }
            if (nos.length === 0 && texto) nos = questoesDoTexto(texto, schema);
            if (nos.length === 0) return false;

            event.preventDefault();
            const transacao = view.state.tr;
            let posicaoFinal: number;
            if (nivelDaPergunta > 0) {
              const posicao = selection.$from.after(nivelDaPergunta);
              transacao.insert(posicao, nos);
              posicaoFinal = posicao + nos.reduce((total, no) => total + no.nodeSize, 0);
            } else {
              transacao.replaceSelection(new Slice(Fragment.from(nos), 0, 0));
              posicaoFinal = transacao.mapping.map(selection.to);
            }
            // Cursor logo depois da(s) pergunta(s) coladas, pronto pra seguir
            // escrevendo ou colar a próxima.
            transacao.setSelection(Selection.near(transacao.doc.resolve(posicaoFinal), 1));
            view.dispatch(transacao.scrollIntoView());
            return true;
          },
        },
      }),
    ];
  },
});

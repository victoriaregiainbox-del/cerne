import { languages } from "@codemirror/language-data";
import { LanguageDescription, type LanguageSupport } from "@codemirror/language";
import type { Completion } from "@codemirror/autocomplete";

// Linguagens oferecidas no seletor do bloco de código das anotações — um
// subconjunto curado das ~180 que o @codemirror/language-data conhece,
// relevante para quem estuda programação (não expomos a lista inteira pra
// não virar um menu gigante e pouco útil).
export const LINGUAGENS_BLOCO_CODIGO = [
  { id: "plaintext", rotulo: "Texto simples", nomeCodeMirror: null },
  { id: "javascript", rotulo: "JavaScript", nomeCodeMirror: "JavaScript" },
  { id: "typescript", rotulo: "TypeScript", nomeCodeMirror: "TypeScript" },
  { id: "python", rotulo: "Python", nomeCodeMirror: "Python" },
  { id: "java", rotulo: "Java", nomeCodeMirror: "Java" },
  { id: "cpp", rotulo: "C++", nomeCodeMirror: "C++" },
  { id: "csharp", rotulo: "C#", nomeCodeMirror: "C#" },
  { id: "php", rotulo: "PHP", nomeCodeMirror: "PHP" },
  { id: "go", rotulo: "Go", nomeCodeMirror: "Go" },
  { id: "rust", rotulo: "Rust", nomeCodeMirror: "Rust" },
  { id: "html", rotulo: "HTML", nomeCodeMirror: "HTML" },
  { id: "css", rotulo: "CSS", nomeCodeMirror: "CSS" },
  { id: "json", rotulo: "JSON", nomeCodeMirror: "JSON" },
  { id: "sql", rotulo: "SQL", nomeCodeMirror: "SQL" },
  { id: "shell", rotulo: "Shell / Bash", nomeCodeMirror: "Shell" },
  { id: "markdown", rotulo: "Markdown", nomeCodeMirror: "Markdown" },
] as const;

export type IdLinguagemBlocoCodigo = (typeof LINGUAGENS_BLOCO_CODIGO)[number]["id"];

const cacheDeCarregamento = new Map<string, Promise<LanguageSupport | null>>();

// Carrega sob demanda (code-splitting automático do bundler) apenas o pacote
// de linguagem realmente usado, em vez de importar as ~180 linguagens do
// @codemirror/language-data de uma vez — evita inchar o bundle do portal com
// suporte a linguagens que a pessoa talvez nunca use.
export function carregarLinguagem(id: string): Promise<LanguageSupport | null> {
  const existente = cacheDeCarregamento.get(id);
  if (existente) return existente;

  const definicao = LINGUAGENS_BLOCO_CODIGO.find((linguagem) => linguagem.id === id);
  const promessa = (async () => {
    if (!definicao?.nomeCodeMirror) return null;
    const descricao: LanguageDescription | null = LanguageDescription.matchLanguageName(
      languages,
      definicao.nomeCodeMirror,
      true
    );
    if (!descricao) return null;
    return descricao.load();
  })();

  cacheDeCarregamento.set(id, promessa);
  return promessa;
}

interface DicaDeCodigo {
  rotulo: string;
  tipo: "function" | "keyword" | "variable" | "class";
  detalhe: string;
  exemplo: string;
}

// Dicas de assinatura e exemplo (estilo "calltip" do IDLE) para os itens de
// autocompletar mais comuns — não substitui um language server real, mas
// cobre o essencial pra quem está aprendendo: o quadro de sugestões do
// CodeMirror mostra `detalhe` ao lado do item e `exemplo` no painel de
// informação ao selecioná-lo.
const DICAS_PYTHON: DicaDeCodigo[] = [
  { rotulo: "print", tipo: "function", detalhe: "(*valores, sep=' ', end='\\n')", exemplo: 'print("Olá", 42)' },
  { rotulo: "len", tipo: "function", detalhe: "(objeto) -> int", exemplo: 'len("abc")  # 3' },
  { rotulo: "range", tipo: "function", detalhe: "(inicio, fim, passo=1)", exemplo: "for i in range(0, 10, 2): ..." },
  { rotulo: "input", tipo: "function", detalhe: "(prompt='') -> str", exemplo: 'nome = input("Seu nome: ")' },
  { rotulo: "def", tipo: "keyword", detalhe: "def nome(args):", exemplo: "def somar(a, b):\n    return a + b" },
  { rotulo: "class", tipo: "keyword", detalhe: "class Nome:", exemplo: "class Pessoa:\n    def __init__(self, nome):\n        self.nome = nome" },
  { rotulo: "for", tipo: "keyword", detalhe: "for item in iteravel:", exemplo: "for numero in [1, 2, 3]:\n    print(numero)" },
  { rotulo: "if", tipo: "keyword", detalhe: "if condicao:", exemplo: "if idade >= 18:\n    print('Maior de idade')" },
  { rotulo: "try", tipo: "keyword", detalhe: "try / except", exemplo: "try:\n    risco()\nexcept ValueError as erro:\n    print(erro)" },
  { rotulo: "sorted", tipo: "function", detalhe: "(iteravel, key=None, reverse=False)", exemplo: "sorted([3, 1, 2])  # [1, 2, 3]" },
  { rotulo: "enumerate", tipo: "function", detalhe: "(iteravel, start=0)", exemplo: "for i, valor in enumerate(lista):\n    ..." },
  { rotulo: "map", tipo: "function", detalhe: "(funcao, iteravel)", exemplo: "list(map(str, [1, 2, 3]))" },
  { rotulo: "filter", tipo: "function", detalhe: "(funcao, iteravel)", exemplo: "list(filter(lambda x: x > 0, numeros))" },
];

const DICAS_JAVASCRIPT: DicaDeCodigo[] = [
  { rotulo: "console.log", tipo: "function", detalhe: "(...valores) => void", exemplo: 'console.log("Olá", 42)' },
  { rotulo: "function", tipo: "keyword", detalhe: "function nome(args) {}", exemplo: "function somar(a, b) {\n  return a + b;\n}" },
  { rotulo: "const", tipo: "keyword", detalhe: "const nome = valor", exemplo: "const total = 10;" },
  { rotulo: "let", tipo: "keyword", detalhe: "let nome = valor", exemplo: "let contador = 0;" },
  { rotulo: "if", tipo: "keyword", detalhe: "if (condicao) {}", exemplo: "if (idade >= 18) {\n  console.log('Maior de idade');\n}" },
  { rotulo: "for", tipo: "keyword", detalhe: "for (init; condicao; passo) {}", exemplo: "for (let i = 0; i < 10; i++) {\n  ...\n}" },
  { rotulo: "map", tipo: "function", detalhe: "array.map(item => novoItem)", exemplo: "[1, 2, 3].map(n => n * 2)  // [2, 4, 6]" },
  { rotulo: "filter", tipo: "function", detalhe: "array.filter(item => condicao)", exemplo: "[1, 2, 3].filter(n => n > 1)  // [2, 3]" },
  { rotulo: "reduce", tipo: "function", detalhe: "array.reduce((acc, item) => acc, inicial)", exemplo: "[1, 2, 3].reduce((soma, n) => soma + n, 0)  // 6" },
  { rotulo: "async", tipo: "keyword", detalhe: "async function nome() {}", exemplo: "async function buscar() {\n  const dados = await fetch(url);\n}" },
  { rotulo: "try", tipo: "keyword", detalhe: "try / catch", exemplo: "try {\n  risco();\n} catch (erro) {\n  console.error(erro);\n}" },
  { rotulo: "JSON.stringify", tipo: "function", detalhe: "(valor) => string", exemplo: 'JSON.stringify({a: 1})  // \'{"a":1}\'' },
];

const DICAS_SQL: DicaDeCodigo[] = [
  { rotulo: "SELECT", tipo: "keyword", detalhe: "SELECT colunas FROM tabela", exemplo: "SELECT nome, idade FROM usuarios;" },
  { rotulo: "WHERE", tipo: "keyword", detalhe: "WHERE condicao", exemplo: "SELECT * FROM usuarios WHERE idade >= 18;" },
  { rotulo: "JOIN", tipo: "keyword", detalhe: "JOIN tabela ON condicao", exemplo: "SELECT * FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;" },
  { rotulo: "GROUP BY", tipo: "keyword", detalhe: "GROUP BY coluna", exemplo: "SELECT categoria, COUNT(*) FROM produtos GROUP BY categoria;" },
  { rotulo: "ORDER BY", tipo: "keyword", detalhe: "ORDER BY coluna [ASC|DESC]", exemplo: "SELECT * FROM vendas ORDER BY data DESC;" },
];

const DICAS_POR_LINGUAGEM: Partial<Record<IdLinguagemBlocoCodigo, DicaDeCodigo[]>> = {
  python: DICAS_PYTHON,
  javascript: DICAS_JAVASCRIPT,
  typescript: DICAS_JAVASCRIPT,
  sql: DICAS_SQL,
};

export function obterSugestoesDaLinguagem(id: string): Completion[] {
  const dicas = DICAS_POR_LINGUAGEM[id as IdLinguagemBlocoCodigo];
  if (!dicas) return [];

  return dicas.map((dica) => ({
    label: dica.rotulo,
    type: dica.tipo,
    detail: dica.detalhe,
    // A própria linguagem (via @codemirror/language-data) já sugere alguns
    // desses mesmos nomes sem exemplo nenhum — o boost garante que a nossa
    // versão com assinatura e exemplo apareça primeiro (e pré-selecionada),
    // em vez das duas ficarem empatadas na lista.
    boost: 10,
    info: () => {
      const painel = document.createElement("div");
      painel.style.maxWidth = "320px";
      painel.style.fontSize = "0.8rem";
      painel.style.whiteSpace = "pre-wrap";
      painel.style.fontFamily = "var(--font-mono, monospace)";
      painel.textContent = dica.exemplo;
      return painel;
    },
  }));
}

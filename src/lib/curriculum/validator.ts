import {
  curriculoBlueprintSchema,
  type CurriculoBlueprint,
  type Topico,
} from "./schema";

export interface RelatorioValidacao {
  valido: boolean;
  pontuacao: number;
  violacoes: string[];
  avisos: string[];
  blueprint?: CurriculoBlueprint;
}

// Rótulos "catch-all" que o briefing proíbe explicitamente quando aparecem
// sem nenhum desdobramento real por trás — comparados por igualdade exata
// após normalização, não por substring, para não confundir com títulos
// legítimos que só mencionam essas palavras (ex.: "Introdução geral ao
// cálculo" não deveria ser barrado; "Geral" sozinho, sim).
const ROTULOS_GENERICOS = new Set([
  "outros",
  "outras",
  "diversos",
  "diversas",
  "miscelanea",
  "conceitos basicos",
  "introducao geral",
  "geral",
  "variados",
  "variadas",
  "assuntos gerais",
  "temas gerais",
  "topicos gerais",
]);

const VERBOS_RASOS = ["aprender", "entender", "saber", "conhecer", "estudar"];

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

function ehRotuloGenerico(titulo: string): boolean {
  return ROTULOS_GENERICOS.has(normalizarTexto(titulo));
}

function ehObjetivoRaso(objetivo: string): boolean {
  const normalizado = normalizarTexto(objetivo);
  return VERBOS_RASOS.some(
    (verbo) => normalizado === verbo || normalizado.startsWith(`${verbo} `)
  );
}

function contarTopicos(topicos: Topico[]): number {
  return topicos.reduce(
    (total, topico) => total + 1 + contarTopicos(topico.subtopicos ?? []),
    0
  );
}

function verificarTopicosGenericos(
  topicos: Topico[],
  caminho: string,
  violacoes: string[]
) {
  for (const topico of topicos) {
    const semDesdobramento = !topico.subtopicos || topico.subtopicos.length === 0;
    const semDescricaoRica = !topico.descricao || topico.descricao.length < 30;

    if (ehRotuloGenerico(topico.titulo) && semDesdobramento && semDescricaoRica) {
      violacoes.push(
        `${caminho} → tópico "${topico.titulo}" é um rótulo genérico sem desdobramento real.`
      );
    }

    if (topico.subtopicos?.length) {
      verificarTopicosGenericos(topico.subtopicos, `${caminho} → ${topico.titulo}`, violacoes);
    }
  }
}

// Detecta ciclo de pré-requisitos com uma busca em profundidade simples
// (o grafo é pequeno — no máximo algumas centenas de módulos).
function detectarCiclo(
  grafo: Map<string, string[]>,
  origem: string,
  visitando: Set<string>,
  visitados: Set<string>
): boolean {
  if (visitando.has(origem)) return true;
  if (visitados.has(origem)) return false;

  visitando.add(origem);
  for (const dependencia of grafo.get(origem) ?? []) {
    if (detectarCiclo(grafo, dependencia, visitando, visitados)) return true;
  }
  visitando.delete(origem);
  visitados.add(origem);
  return false;
}

export function validarProfundidadeCurriculo(entrada: unknown): RelatorioValidacao {
  const resultadoSchema = curriculoBlueprintSchema.safeParse(entrada);

  if (!resultadoSchema.success) {
    return {
      valido: false,
      pontuacao: 0,
      violacoes: resultadoSchema.error.issues.map(
        (problema) => `${problema.path.join(".")}: ${problema.message}`
      ),
      avisos: [],
    };
  }

  const blueprint = resultadoSchema.data;
  const violacoes: string[] = [];
  const avisos: string[] = [];

  if (ehRotuloGenerico(blueprint.titulo)) {
    violacoes.push(`O título do currículo "${blueprint.titulo}" é genérico demais.`);
  }

  const tituloModulosNormalizados = new Set<string>();
  for (const eixo of blueprint.eixos) {
    if (ehRotuloGenerico(eixo.titulo)) {
      violacoes.push(`Eixo "${eixo.titulo}" é um rótulo genérico sem identidade própria.`);
    }

    for (const modulo of eixo.modulos) {
      tituloModulosNormalizados.add(normalizarTexto(modulo.titulo));

      if (ehRotuloGenerico(modulo.titulo)) {
        violacoes.push(
          `Eixo "${eixo.titulo}" → módulo "${modulo.titulo}" é um rótulo genérico sem identidade própria.`
        );
      }

      const numeroTopicos = contarTopicos(modulo.topicos);
      if (numeroTopicos < 5) {
        violacoes.push(
          `Eixo "${eixo.titulo}" → módulo "${modulo.titulo}" tem só ${numeroTopicos} tópicos no total (mínimo 5).`
        );
      }

      verificarTopicosGenericos(
        modulo.topicos,
        `Eixo "${eixo.titulo}" → módulo "${modulo.titulo}"`,
        violacoes
      );

      const objetivosRasos = modulo.objetivosAprendizagem.filter(ehObjetivoRaso);
      if (objetivosRasos.length > 0) {
        avisos.push(
          `Eixo "${eixo.titulo}" → módulo "${modulo.titulo}" tem ${objetivosRasos.length} objetivo(s) raso(s) (ex.: "${objetivosRasos[0]}") — objetivos precisam descrever uma capacidade verificável, não só nomear o assunto.`
        );
      }
    }
  }

  // Todo pré-requisito precisa apontar para um módulo que realmente existe
  // na árvore, e a cadeia de pré-requisitos não pode formar um ciclo.
  const grafoPreRequisitos = new Map<string, string[]>();
  for (const eixo of blueprint.eixos) {
    for (const modulo of eixo.modulos) {
      const chave = normalizarTexto(modulo.titulo);
      const dependencias: string[] = [];

      for (const preRequisito of modulo.preRequisitos) {
        const chaveDependencia = normalizarTexto(preRequisito);
        if (!tituloModulosNormalizados.has(chaveDependencia)) {
          violacoes.push(
            `Módulo "${modulo.titulo}" lista "${preRequisito}" como pré-requisito, mas nenhum módulo com esse título existe na árvore.`
          );
          continue;
        }
        dependencias.push(chaveDependencia);
      }

      grafoPreRequisitos.set(chave, dependencias);
    }
  }

  const visitados = new Set<string>();
  for (const chave of grafoPreRequisitos.keys()) {
    if (detectarCiclo(grafoPreRequisitos, chave, new Set(), visitados)) {
      violacoes.push(
        `Foi encontrado um ciclo de pré-requisitos envolvendo o módulo "${chave}" — a ordem de aprendizagem fica impossível de seguir.`
      );
      break;
    }
  }

  const pontuacao = Math.max(
    0,
    100 - violacoes.length * 10 - Math.min(avisos.length, 5) * 3
  );

  return {
    valido: violacoes.length === 0,
    pontuacao,
    violacoes,
    avisos,
    blueprint,
  };
}

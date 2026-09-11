import * as programacaoPython from "./seeds/programacao-python";
import * as concursoBancoDoBrasil from "./seeds/concurso-banco-do-brasil";
import * as ingles from "./seeds/ingles";
import * as enfermagem from "./seeds/enfermagem";
import * as direitoConstitucional from "./seeds/direito-constitucional";
import * as marketingDigital from "./seeds/marketing-digital";
import * as fintechFullstackUxui from "./seeds/fintech-fullstack-uxui";

// Biblioteca curada: currículos completos, escritos e revisados à mão,
// usados como padrão de qualidade e para os assuntos mais buscados —
// nenhuma chamada de IA é feita para esses.
export const CATALOGO_CURADO = [
  programacaoPython,
  concursoBancoDoBrasil,
  ingles,
  enfermagem,
  direitoConstitucional,
  marketingDigital,
  fintechFullstackUxui,
];

export type EntradaCatalogoCurado = (typeof CATALOGO_CURADO)[number];

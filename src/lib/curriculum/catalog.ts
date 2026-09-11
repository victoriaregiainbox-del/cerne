import * as programacaoPython from "./seeds/programacao-python";
import * as concursoBancoDoBrasil from "./seeds/concurso-banco-do-brasil";
import * as ingles from "./seeds/ingles";
import * as enfermagem from "./seeds/enfermagem";
import * as direitoConstitucional from "./seeds/direito-constitucional";
import * as marketingDigital from "./seeds/marketing-digital";
import * as desenvolvedorFullStack from "./seeds/desenvolvedor-full-stack";
import * as uxUiDesignerFintech from "./seeds/ux-ui-designer-fintech";

// Biblioteca curada: currículos completos, escritos e revisados à mão,
// usados como padrão de qualidade e para os assuntos mais buscados —
// nenhuma chamada de IA é feita para esses.
//
// O currículo combinado "Desenvolvedor Full-Stack & UX/UI Designer
// Especialista em FinTechs" foi dividido a pedido da usuária em dois
// currículos independentes: "Desenvolvedor Full-Stack" (aqui) e "UX/UI
// Designer Especialista em FinTechs" — cada um completo por conta própria,
// não uma metade do outro.
export const CATALOGO_CURADO = [
  programacaoPython,
  concursoBancoDoBrasil,
  ingles,
  enfermagem,
  direitoConstitucional,
  marketingDigital,
  desenvolvedorFullStack,
  uxUiDesignerFintech,
];

export type EntradaCatalogoCurado = (typeof CATALOGO_CURADO)[number];

import type { CurriculoBlueprint } from "../schema";

export const slug = "concurso-banco-do-brasil";
export const aliases = [
  "concurso banco do brasil",
  "concurso bb",
  "analista banco do brasil",
  "analista bb",
  "concurso bancário",
  "concurso bancario",
  "prova banco do brasil",
  "edital banco do brasil",
  "concurso banco do brasil analista",
  "conhecimentos bancários concurso",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "Concurso de Analista do Banco do Brasil",
  descricao:
    "Trilha completa de preparação para o cargo de Analista do Banco do Brasil: língua portuguesa aplicada a provas objetivas, matemática financeira e raciocínio lógico-matemático, conhecimentos bancários e mercado financeiro, e ética no setor público somada às atualidades do mercado financeiro — cobrindo o que historicamente é cobrado nesse tipo de certame.",
  area: "Concursos Bancários",
  eixos: [
    {
      titulo: "Língua Portuguesa para Concursos",
      descricao:
        "Interpretação de texto, gramática normativa e redação oficial no formato exigido por provas de concurso: da leitura crítica de textos dissertativos à produção de expedientes institucionais corretos e claros.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Compreensão e interpretação de textos em provas objetivas",
          descricao:
            "Estratégias de leitura para textos dissertativo-argumentativos em provas de múltipla escolha: como localizar informação explícita, inferir sentido implícito e reconhecer a tese central de um texto inédito.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue identificar a ideia central e as ideias secundárias de um texto dissertativo-argumentativo de prova.",
            "Consegue diferenciar informação explícita de inferência exigida pelo enunciado da questão.",
            "Consegue reconhecer relações de causa-consequência, comparação e contraste entre parágrafos.",
            "Consegue identificar a intenção comunicativa (persuadir, informar, argumentar) de um trecho.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Responder com base no \"achismo\" pessoal em vez de buscar a resposta sustentada pelo texto.",
            "Confundir a opinião do autor com um fato apresentado no texto.",
            "Ignorar conectivos que sinalizam mudança de direção argumentativa, como \"no entanto\" e \"contudo\".",
            "Marcar como certa uma alternativa que generaliza o que o texto restringe.",
          ],
          criterioDominio:
            "Diante de um texto inédito de até 30 linhas, a pessoa responde corretamente a um conjunto de questões que exigem localizar informação explícita, inferir sentido implícito e identificar a tese central, sem consultar gabarito.",
          tiposExercicio: ["QUESTAO", "LEITURA", "PRATICA"],
          glossario: [
            { termo: "Tese", definicao: "Afirmação central que o texto defende ou sustenta ao longo do desenvolvimento argumentativo." },
            { termo: "Inferência", definicao: "Conclusão obtida a partir de pistas do texto, não escrita explicitamente nele." },
            { termo: "Conectivo (elemento de coesão)", definicao: "Palavra ou expressão que liga orações ou parágrafos indicando uma relação lógica entre eles." },
            { termo: "Paráfrase", definicao: "Reescrita de um trecho mantendo o mesmo sentido com outras palavras, comum em alternativas de prova." },
          ],
          topicos: [
            { titulo: "Estrutura do texto dissertativo-argumentativo", descricao: "Introdução, desenvolvimento e conclusão, e como cada parte sustenta a tese do texto." },
            { titulo: "Ideia central x ideias secundárias", descricao: "Como distinguir o argumento principal dos exemplos e detalhes que o sustentam." },
            { titulo: "Inferência e pressuposição em questões de prova", descricao: "A diferença entre o que o texto afirma e o que pode ser deduzido dele." },
            { titulo: "Coesão textual: conectivos e relações lógicas entre parágrafos", descricao: "Como os conectivos sinalizam adição, oposição, causa e conclusão." },
            { titulo: "Coerência textual e progressão de sentido", descricao: "Como as ideias se encadeiam sem contradição ao longo do texto." },
            { titulo: "Técnicas de eliminação de alternativas em questões de interpretação", descricao: "Reconhecendo generalizações indevidas e distorções propositais nas alternativas erradas." },
          ],
        },
        {
          titulo: "Morfologia e classes de palavras",
          descricao:
            "Classificação das palavras conforme sua função no contexto: substantivos, verbos, pronomes, advérbios e conectivos, com foco nos casos mais cobrados em provas de concurso.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue classificar uma palavra quanto à classe gramatical considerando seu emprego no contexto.",
            "Consegue identificar flexões de gênero, número e grau que alteram o sentido de um enunciado.",
            "Consegue diferenciar pronomes relativos de pronomes demonstrativos em uma oração.",
            "Consegue reconhecer o emprego correto de conjunções coordenativas e subordinativas.",
          ],
          preRequisitos: ["Compreensão e interpretação de textos em provas objetivas"],
          errosComuns: [
            "Classificar uma palavra pela forma isolada, ignorando a função que ela exerce na frase.",
            "Confundir advérbio com adjetivo quando a palavra pode assumir as duas funções.",
            "Não perceber a diferença entre \"que\" pronome relativo e \"que\" conjunção integrante.",
          ],
          criterioDominio:
            "A pessoa analisa uma frase completa e classifica corretamente cada palavra quanto à classe gramatical, justificando pela função sintática exercida.",
          tiposExercicio: ["QUESTAO", "FLASHCARD", "PRATICA"],
          glossario: [
            { termo: "Classe gramatical", definicao: "Categoria a que uma palavra pertence conforme sua função, como substantivo, verbo ou adjetivo." },
            { termo: "Pronome relativo", definicao: "Pronome que retoma um termo anterior e introduz uma oração subordinada adjetiva." },
            { termo: "Conjunção subordinativa", definicao: "Elemento que liga uma oração dependente a uma oração principal, indicando causa, condição, tempo etc." },
            { termo: "Transitividade verbal", definicao: "Propriedade do verbo relacionada à necessidade, ou não, de complemento para completar seu sentido." },
          ],
          topicos: [
            { titulo: "Substantivo, adjetivo e artigo", descricao: "Flexões de gênero, número e grau e seu efeito de sentido." },
            { titulo: "Verbo: modo, tempo e voz", descricao: "Como modo e tempo verbal mudam a interpretação de um enunciado de prova." },
            { titulo: "Pronomes pessoais, possessivos, demonstrativos e relativos", descricao: "Função de cada tipo de pronome e os casos de ambiguidade mais cobrados." },
            { titulo: "Advérbio e suas circunstâncias", descricao: "Como o advérbio modifica verbo, adjetivo ou outro advérbio." },
            { titulo: "Preposições e conjunções: valores semânticos", descricao: "O sentido que cada preposição ou conjunção agrega à frase." },
            { titulo: "Emprego do \"que\" e do \"se\" em diferentes funções", descricao: "Reconhecendo pronome relativo, conjunção integrante e partícula apassivadora." },
          ],
        },
        {
          titulo: "Sintaxe do período simples e composto",
          descricao:
            "Análise sintática de orações simples e compostas, com foco em regência e concordância verbal e nominal, os pontos mais recorrentes em provas objetivas de português.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue identificar sujeito, predicado e seus complementos em uma oração.",
            "Consegue classificar as orações coordenadas e subordinadas de um período composto.",
            "Consegue aplicar corretamente a regência verbal e nominal em frases de prova.",
            "Consegue aplicar a concordância verbal e nominal em casos com sujeito composto ou oculto.",
          ],
          preRequisitos: ["Morfologia e classes de palavras"],
          errosComuns: [
            "Confundir objeto direto com objeto indireto ao classificar complementos verbais.",
            "Aplicar a concordância pelo termo mais próximo em vez do núcleo do sujeito.",
            "Errar a regência de verbos como \"assistir\", \"aspirar\" e \"preferir\" fora do sentido usual.",
            "Não identificar orações reduzidas de gerúndio, particípio ou infinitivo.",
          ],
          criterioDominio:
            "A pessoa analisa sintaticamente um período composto por subordinação e coordenação, identifica cada oração e corrige eventuais erros de concordância e regência propositalmente inseridos.",
          tiposExercicio: ["QUESTAO", "PRATICA", "LEITURA"],
          glossario: [
            { termo: "Período composto", definicao: "Período formado por duas ou mais orações, ligadas por coordenação ou subordinação." },
            { termo: "Oração subordinada adverbial", definicao: "Oração que exerce função de advérbio em relação à oração principal, indicando causa, tempo, condição etc." },
            { termo: "Regência verbal", definicao: "Relação de dependência entre um verbo e seus complementos, definindo a preposição exigida." },
            { termo: "Concordância verbal", definicao: "Ajuste do verbo em número e pessoa com o sujeito da oração." },
          ],
          topicos: [
            { titulo: "Termos essenciais e integrantes da oração", descricao: "Sujeito, predicado, objeto direto e indireto, complemento nominal." },
            { titulo: "Orações coordenadas sindéticas e assindéticas", descricao: "Como reconhecer a relação lógica entre orações independentes." },
            { titulo: "Orações subordinadas substantivas", descricao: "Função de sujeito, objeto ou predicativo exercida por uma oração inteira." },
            { titulo: "Orações subordinadas adjetivas e adverbiais", descricao: "Diferença entre restringir um termo e indicar uma circunstância." },
            { titulo: "Regência verbal e nominal", descricao: "Casos de regência mais cobrados e o uso correto de preposições exigidas." },
            { titulo: "Concordância verbal e nominal em casos especiais", descricao: "Sujeito composto, sujeito oculto, coletivos e expressões partitivas." },
          ],
        },
        {
          titulo: "Ortografia, acentuação gráfica e emprego do sinal de crase",
          descricao:
            "As regras de acentuação vigentes, o emprego correto do sinal de crase e os erros ortográficos mais frequentes em provas, incluindo parônimos e homônimos.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue aplicar as regras de acentuação gráfica vigentes após o Acordo Ortográfico.",
            "Consegue decidir corretamente pelo emprego ou não do sinal de crase em uma frase.",
            "Consegue identificar e corrigir os erros ortográficos mais comuns em textos de prova envolvendo parônimos e homônimos.",
          ],
          preRequisitos: ["Sintaxe do período simples e composto"],
          errosComuns: [
            "Colocar crase antes de palavras masculinas ou verbos, por generalização incorreta da regra.",
            "Confundir \"mau\" e \"mal\", \"mas\" e \"mais\", \"onde\" e \"aonde\" em contexto de prova.",
            "Esquecer que não há crase diante de pronomes que não admitem artigo feminino.",
          ],
          criterioDominio:
            "A pessoa revisa um texto com erros propositais de ortografia, acentuação e crase e corrige todos eles, justificando cada correção pela regra aplicável.",
          tiposExercicio: ["QUESTAO", "FLASHCARD", "PRATICA"],
          glossario: [
            { termo: "Crase", definicao: "Fusão da preposição \"a\" com o artigo feminino \"a\" ou com o \"a\" de pronomes demonstrativos." },
            { termo: "Parônimos", definicao: "Palavras de grafia e som semelhantes mas significado diferente, como cumprimento e comprimento." },
            { termo: "Homônimos", definicao: "Palavras com mesma grafia ou pronúncia mas significados diferentes." },
            { termo: "Hiato e ditongo", definicao: "Encontros vocálicos que seguem regras específicas de acentuação gráfica." },
          ],
          topicos: [
            { titulo: "Regras gerais de acentuação (oxítonas, paroxítonas, proparoxítonas)", descricao: "Critérios para decidir quando uma palavra recebe acento." },
            { titulo: "Acentuação de hiatos e ditongos", descricao: "Casos especiais que fogem à regra geral de acentuação." },
            { titulo: "Regra geral de emprego do sinal de crase", descricao: "A fusão da preposição \"a\" com o artigo feminino \"a\"." },
            { titulo: "Casos especiais e facultativos de crase", descricao: "Crase antes de pronomes possessivos, locuções e horas." },
            { titulo: "Parônimos e homônimos mais cobrados em concurso", descricao: "Lista dos pares mais recorrentes e como diferenciá-los pelo contexto." },
          ],
        },
        {
          titulo: "Redação oficial e comunicação institucional",
          descricao:
            "Os princípios da redação oficial e a estrutura dos principais expedientes institucionais, com foco em adequar a linguagem ao registro formal exigido pela administração pública e por instituições financeiras.",
          nivelCognitivo: "CRIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue redigir um texto seguindo os princípios da redação oficial: impessoalidade, clareza, concisão e formalidade.",
            "Consegue identificar a estrutura e a finalidade dos principais expedientes oficiais, como ofício, memorando e e-mail institucional.",
            "Consegue reescrever um trecho informal adequando-o ao padrão culto e ao registro institucional exigido.",
          ],
          preRequisitos: ["Ortografia, acentuação gráfica e emprego do sinal de crase"],
          errosComuns: [
            "Usar linguagem coloquial ou gírias em um texto que exige registro formal.",
            "Confundir os destinatários e a estrutura de ofício com a de memorando.",
            "Escrever parágrafos longos demais, prejudicando a clareza exigida pela redação oficial.",
          ],
          criterioDominio:
            "A pessoa redige um documento institucional curto, como um memorando, que atende aos princípios da redação oficial, sem marcas de informalidade e com argumentação clara.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Impessoalidade", definicao: "Princípio que exige ausência de marcas de opinião pessoal no texto oficial." },
            { termo: "Concisão", definicao: "Transmitir a maior quantidade de informação com o menor número de palavras necessário." },
            { termo: "Ofício", definicao: "Expediente usado para comunicação externa entre órgãos, instituições ou autoridades." },
            { termo: "Memorando", definicao: "Expediente de comunicação interna, ágil, entre unidades de um mesmo órgão ou instituição." },
          ],
          topicos: [
            { titulo: "Princípios da redação oficial: clareza, concisão, impessoalidade e formalidade", descricao: "Os quatro pilares que orientam qualquer texto institucional." },
            { titulo: "Estrutura do ofício e do memorando", descricao: "Diferenças de destinatário, finalidade e formatação entre os dois expedientes." },
            { titulo: "E-mail institucional e comunicação corporativa", descricao: "Adaptação dos princípios da redação oficial a um canal mais ágil." },
            { titulo: "Adequação de registro: da linguagem coloquial à norma culta", descricao: "Como identificar e eliminar marcas de informalidade num texto." },
            { titulo: "Revisão textual: coesão, coerência e correção gramatical no texto final", descricao: "O último passo antes de considerar um documento institucional pronto." },
          ],
        },
      ],
    },
    {
      titulo: "Matemática Financeira e Raciocínio Lógico-Matemático",
      descricao:
        "Do cálculo de porcentagens e juros à montagem de planilhas de amortização, somados aos fundamentos de lógica proposicional, contagem e probabilidade cobrados em provas de banca.",
      nivel: "FUNDAMENTOS",
      ordem: 1,
      modulos: [
        {
          titulo: "Porcentagem, razão, proporção e regra de três aplicadas a finanças",
          descricao:
            "Cálculo de porcentagens com aumentos e descontos sucessivos, e resolução de problemas com razão, proporção e regra de três simples e composta em contextos financeiros.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue resolver problemas de porcentagem envolvendo aumentos e descontos sucessivos.",
            "Consegue montar e resolver uma regra de três simples e composta em contextos financeiros.",
            "Consegue aplicar razão e proporção para comparar indicadores financeiros.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Somar percentuais sucessivos em vez de compor os fatores multiplicativos corretamente.",
            "Inverter a proporcionalidade direta e inversa ao montar uma regra de três composta.",
            "Calcular desconto sobre o valor já descontado em vez do valor original, quando o enunciado pede o contrário.",
          ],
          criterioDominio:
            "A pessoa resolve corretamente uma questão de aumentos e descontos sucessivos e uma regra de três composta com pelo menos três grandezas, dentro do tempo médio de uma questão de prova.",
          tiposExercicio: ["QUESTAO", "PRATICA", "FLASHCARD"],
          glossario: [
            { termo: "Fator multiplicativo", definicao: "Número pelo qual se multiplica um valor para aplicar um aumento ou desconto percentual." },
            { termo: "Proporcionalidade direta", definicao: "Relação em que o aumento de uma grandeza causa aumento proporcional de outra." },
            { termo: "Proporcionalidade inversa", definicao: "Relação em que o aumento de uma grandeza causa diminuição proporcional de outra." },
            { termo: "Regra de três composta", definicao: "Técnica para resolver problemas com três ou mais grandezas relacionadas entre si." },
          ],
          topicos: [
            { titulo: "Porcentagem: cálculo direto e fator multiplicativo", descricao: "Duas formas equivalentes de calcular um percentual sobre um valor." },
            { titulo: "Aumentos e descontos sucessivos", descricao: "Por que percentuais sucessivos não se somam diretamente." },
            { titulo: "Razão e proporção entre grandezas", descricao: "Comparação relativa entre indicadores financeiros." },
            { titulo: "Regra de três simples", descricao: "Resolução de problemas com duas grandezas diretamente ou inversamente proporcionais." },
            { titulo: "Regra de três composta com múltiplas grandezas", descricao: "Montagem do problema quando há três ou mais grandezas envolvidas." },
          ],
        },
        {
          titulo: "Juros simples e compostos",
          descricao:
            "Cálculo de montante e juros nos regimes simples e composto, conversão entre taxas nominal, efetiva, proporcional e equivalente, e uso de logaritmo para encontrar prazo ou taxa.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue calcular o montante e os juros de uma aplicação sob o regime simples e sob o regime composto.",
            "Consegue converter taxas de juros entre diferentes períodos: nominal, efetiva, proporcional e equivalente.",
            "Consegue decidir qual regime de capitalização se aplica a um enunciado de prova.",
            "Consegue resolver problemas de juros compostos usando logaritmo quando necessário para encontrar o prazo.",
          ],
          preRequisitos: ["Porcentagem, razão, proporção e regra de três aplicadas a finanças"],
          errosComuns: [
            "Aplicar a fórmula de juros simples em um problema que descreve capitalização composta, e vice-versa.",
            "Confundir taxa nominal com taxa efetiva ao converter períodos.",
            "Somar taxas equivalentes em vez de compor os fatores (1+i) corretamente.",
            "Esquecer de converter a taxa e o prazo para a mesma unidade de tempo antes de aplicar a fórmula.",
          ],
          criterioDominio:
            "A pessoa resolve, sem consulta, um problema de montante a juros compostos com conversão de taxa e um problema de juros simples, identificando corretamente qual regime cada enunciado exige.",
          tiposExercicio: ["QUESTAO", "PRATICA"],
          glossario: [
            { termo: "Montante", definicao: "Valor final resultante da soma do capital com os juros acumulados." },
            { termo: "Taxa nominal", definicao: "Taxa de juros anunciada, sem considerar a capitalização dentro do período de referência." },
            { termo: "Taxa efetiva", definicao: "Taxa que já incorpora o efeito da capitalização dentro do período de referência." },
            { termo: "Taxas equivalentes", definicao: "Taxas que, aplicadas a um mesmo capital em regime composto, produzem o mesmo montante ao final do período." },
          ],
          topicos: [
            { titulo: "Juros simples: capital, taxa e tempo", descricao: "Fórmula linear de crescimento do montante ao longo do tempo." },
            { titulo: "Juros compostos: capitalização e montante", descricao: "Crescimento exponencial do montante pela incidência de juros sobre juros." },
            { titulo: "Taxas nominal, efetiva, proporcional e equivalente", descricao: "Diferenças conceituais entre cada tipo de taxa." },
            { titulo: "Conversão de taxas entre períodos distintos", descricao: "Como transformar uma taxa mensal em anual e vice-versa nos dois regimes." },
            { titulo: "Uso de logaritmo para encontrar prazo ou taxa", descricao: "Isolando o expoente numa equação de juros compostos." },
            { titulo: "Comparação entre regime simples e composto ao longo do tempo", descricao: "Em que ponto o composto ultrapassa o simples para uma mesma taxa." },
          ],
        },
        {
          titulo: "Sistemas de amortização e séries de pagamento",
          descricao:
            "Cálculo de séries uniformes de pagamento e construção de planilhas de amortização pelos sistemas Price e SAC, incluindo o cálculo do saldo devedor em qualquer ponto do contrato.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue calcular as prestações de uma série uniforme de pagamentos usando valor presente e valor futuro.",
            "Consegue montar uma planilha de amortização pelo Sistema Price e pelo Sistema de Amortização Constante (SAC).",
            "Consegue comparar o total de juros pagos entre SAC e Price para um mesmo financiamento.",
            "Consegue identificar o saldo devedor de um financiamento em um momento intermediário do contrato.",
          ],
          preRequisitos: ["Juros simples e compostos"],
          errosComuns: [
            "Confundir o Sistema Price, de prestações constantes, com o SAC, de amortização constante, ao montar a planilha.",
            "Calcular o saldo devedor pela diferença simples entre parcelas pagas e total, ignorando os juros embutidos.",
            "Aplicar a fórmula de valor presente de série uniforme sem verificar se a série é postecipada ou antecipada.",
          ],
          criterioDominio:
            "A pessoa monta a planilha completa de amortização de um financiamento pequeno pelos dois sistemas, calcula o saldo devedor em uma parcela intermediária e explica por que o total de juros difere entre eles.",
          tiposExercicio: ["PRATICA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Valor presente", definicao: "Valor de uma quantia futura trazido para a data zero, descontado a uma taxa de juros." },
            { termo: "Sistema Price", definicao: "Sistema de amortização de financiamentos com prestações periódicas constantes." },
            { termo: "SAC", definicao: "Sistema de Amortização Constante, em que a parcela de amortização é fixa e a prestação total decresce ao longo do tempo." },
            { termo: "Saldo devedor", definicao: "Valor ainda não amortizado de um financiamento em um momento qualquer do contrato." },
          ],
          topicos: [
            { titulo: "Valor presente e valor futuro de uma série uniforme", descricao: "Fórmulas para trazer ou levar uma sequência de pagamentos no tempo." },
            { titulo: "Séries postecipadas e antecipadas", descricao: "Diferença de cálculo conforme o pagamento ocorre no início ou no fim de cada período." },
            { titulo: "Sistema de Amortização Constante (SAC)", descricao: "Construção da planilha com amortização fixa e juros decrescentes." },
            { titulo: "Sistema Price (Tabela Price)", descricao: "Construção da planilha com prestação constante e composição variável entre juros e amortização." },
            { titulo: "Cálculo do saldo devedor em qualquer momento do contrato", descricao: "Duas formas de calcular o saldo: pela soma das amortizações futuras ou pelo valor presente restante." },
            { titulo: "Comparação de custo total entre SAC e Price", descricao: "Por que o SAC costuma gerar menos juros totais que o Price num mesmo financiamento." },
          ],
        },
        {
          titulo: "Lógica proposicional: conectivos, tabelas-verdade e equivalências",
          descricao:
            "Tradução de sentenças em linguagem natural para proposições lógicas, construção de tabelas-verdade, equivalências notáveis e negação de proposições compostas e com quantificadores.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue traduzir uma sentença em linguagem natural para uma proposição lógica simbólica.",
            "Consegue construir a tabela-verdade de uma proposição composta com até quatro conectivos.",
            "Consegue identificar equivalências lógicas, como a equivalência entre \"se p então q\" e \"não p ou q\".",
            "Consegue determinar a negação correta de proposições compostas, incluindo as que têm quantificadores.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Negar \"e\" como \"e\" em vez de aplicar a lei de De Morgan e trocar por \"ou\".",
            "Confundir condicional com bicondicional ao montar a tabela-verdade.",
            "Errar a negação de proposições com \"todo\" e \"algum\", trocando os quantificadores incorretamente.",
          ],
          criterioDominio:
            "A pessoa resolve uma questão que exige montar a tabela-verdade de uma proposição composta e outra que exige negar corretamente uma proposição com quantificador, sem erros.",
          tiposExercicio: ["QUESTAO", "PRATICA", "FLASHCARD"],
          glossario: [
            { termo: "Proposição", definicao: "Sentença declarativa que pode ser classificada como verdadeira ou falsa, nunca as duas ao mesmo tempo." },
            { termo: "Conectivo lógico", definicao: "Elemento, como \"e\", \"ou\", \"se-então\" ou \"se e somente se\", que combina proposições simples em uma composta." },
            { termo: "Tabela-verdade", definicao: "Tabela que lista todos os valores lógicos possíveis de uma proposição composta." },
            { termo: "Lei de De Morgan", definicao: "Regra que define como negar corretamente proposições formadas com \"e\" e com \"ou\"." },
          ],
          topicos: [
            { titulo: "Proposições simples e compostas", descricao: "O que caracteriza uma sentença como proposição lógica." },
            { titulo: "Conectivos: negação, conjunção, disjunção, condicional e bicondicional", descricao: "O valor lógico resultante de cada operação sobre proposições." },
            { titulo: "Construção de tabelas-verdade", descricao: "Método sistemático para listar todas as combinações possíveis de valores lógicos." },
            { titulo: "Equivalências lógicas notáveis", descricao: "Reescrita de proposições condicionais e suas variantes contrapositiva, recíproca e inversa." },
            { titulo: "Negação de proposições compostas", descricao: "Aplicação da lei de De Morgan a conjunções e disjunções." },
            { titulo: "Quantificadores lógicos: \"todo\", \"algum\" e \"nenhum\"", descricao: "Como negar corretamente proposições que contêm quantificadores." },
          ],
        },
        {
          titulo: "Estruturas lógicas: conjuntos, contagem e probabilidade",
          descricao:
            "Resolução de problemas com diagramas de conjuntos, princípios de contagem (arranjo, permutação e combinação) e cálculo de probabilidade de eventos simples, compostos e condicionais.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue resolver problemas de conjuntos usando diagramas de Venn com duas ou três categorias.",
            "Consegue aplicar princípios de contagem, como o multiplicativo, a permutação e a combinação, para resolver problemas de arranjo.",
            "Consegue calcular a probabilidade de eventos simples e compostos, incluindo eventos independentes e mutuamente exclusivos.",
            "Consegue decidir entre arranjo, permutação e combinação conforme a importância da ordem no problema.",
          ],
          preRequisitos: ["Lógica proposicional: conectivos, tabelas-verdade e equivalências"],
          errosComuns: [
            "Usar combinação quando o problema exige ordem, ou usar arranjo quando a ordem é irrelevante.",
            "Esquecer de subtrair a interseção ao calcular a união de dois ou três conjuntos.",
            "Multiplicar probabilidades de eventos que não são independentes sem calcular a probabilidade condicional.",
          ],
          criterioDominio:
            "A pessoa resolve um problema de diagrama de conjuntos com três categorias, um problema de contagem que exige decidir entre combinação e arranjo, e um problema de probabilidade condicional, todos sem consulta.",
          tiposExercicio: ["QUESTAO", "PRATICA"],
          glossario: [
            { termo: "Diagrama de Venn", definicao: "Representação gráfica de conjuntos e das interseções entre eles." },
            { termo: "Princípio multiplicativo", definicao: "Regra de contagem que multiplica o número de possibilidades de eventos sucessivos e independentes." },
            { termo: "Combinação", definicao: "Agrupamento de elementos em que a ordem entre eles não importa para o resultado." },
            { termo: "Probabilidade condicional", definicao: "Probabilidade de um evento ocorrer dado que outro evento já ocorreu." },
          ],
          topicos: [
            { titulo: "Operações com conjuntos e diagramas de Venn", descricao: "União, interseção e diferença representadas graficamente." },
            { titulo: "Princípio fundamental da contagem", descricao: "Multiplicação de possibilidades em eventos sucessivos." },
            { titulo: "Permutações simples e com repetição", descricao: "Contagem de arranjos que usam todos os elementos disponíveis." },
            { titulo: "Combinações e arranjos", descricao: "Critério de decisão entre os dois conforme a relevância da ordem." },
            { titulo: "Probabilidade de eventos simples, compostos e condicionais", descricao: "Cálculo da chance de ocorrência de um ou mais eventos relacionados." },
          ],
        },
      ],
    },
    {
      titulo: "Conhecimentos Bancários e Mercado Financeiro",
      descricao:
        "A estrutura do Sistema Financeiro Nacional, o papel do Banco Central, os produtos e serviços bancários de varejo, os meios de pagamento e os principais produtos de investimento do mercado de capitais.",
      nivel: "INTERMEDIARIO",
      ordem: 2,
      modulos: [
        {
          titulo: "Estrutura e órgãos do Sistema Financeiro Nacional",
          descricao:
            "A organização do SFN e as competências de cada órgão normativo e supervisor: CMN, Banco Central, CVM, Susep e Previc, e a classificação das instituições financeiras por subsistema.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue descrever a estrutura do Sistema Financeiro Nacional e o papel de cada órgão normativo e supervisor.",
            "Consegue diferenciar as competências do CMN, do Banco Central e da CVM.",
            "Consegue classificar uma instituição financeira conforme o subsistema a que pertence: monetário, não monetário ou de valores mobiliários.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Confundir a função normativa do CMN com a função executiva e fiscalizadora do Banco Central.",
            "Atribuir à CVM competências que na verdade são do Banco Central, ou vice-versa.",
            "Achar que todos os bancos exercem as mesmas funções, ignorando a diferença entre bancos comerciais, de investimento e múltiplos.",
          ],
          criterioDominio:
            "A pessoa monta corretamente o organograma do SFN, atribuindo a cada órgão (CMN, Bacen, CVM, Susep, Previc) suas competências reais, sem confundir função normativa com executiva.",
          tiposExercicio: ["QUESTAO", "LEITURA", "FLASHCARD"],
          glossario: [
            { termo: "Sistema Financeiro Nacional (SFN)", definicao: "Conjunto de instituições e normas que regulam a intermediação financeira no país." },
            { termo: "CMN", definicao: "Conselho Monetário Nacional, órgão normativo máximo do Sistema Financeiro Nacional." },
            { termo: "Banco múltiplo", definicao: "Instituição autorizada a operar simultaneamente em mais de uma carteira, como comercial, investimento e crédito imobiliário." },
            { termo: "CVM", definicao: "Comissão de Valores Mobiliários, órgão regulador do mercado de capitais." },
          ],
          topicos: [
            { titulo: "Órgãos normativos: CMN e suas resoluções", descricao: "O papel do CMN na definição das diretrizes gerais do SFN." },
            { titulo: "Órgãos supervisores: Bacen, CVM, Susep e Previc", descricao: "As competências de fiscalização de cada órgão sobre seu segmento." },
            { titulo: "Instituições financeiras monetárias e não monetárias", descricao: "A diferença entre instituições que criam moeda escritural e as que não criam." },
            { titulo: "Bancos comerciais, de investimento e múltiplos", descricao: "As carteiras que cada tipo de banco está autorizado a operar." },
            { titulo: "Instituições auxiliares do mercado financeiro", descricao: "Corretoras, distribuidoras e sua função de intermediação." },
            { titulo: "Sistema de distribuição de títulos e valores mobiliários", descricao: "Como títulos chegam ao investidor final através dos intermediários." },
          ],
        },
        {
          titulo: "Banco Central do Brasil e política monetária",
          descricao:
            "As funções do Banco Central, os instrumentos de política monetária, o regime de metas de inflação, o papel do Copom e a autonomia do Banco Central.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue explicar como cada instrumento de política monetária, como depósito compulsório, redesconto e open market, afeta a liquidez do sistema.",
            "Consegue relacionar a taxa Selic à meta de inflação definida pelo regime de metas.",
            "Consegue descrever o papel do Banco Central na supervisão prudencial das instituições financeiras.",
            "Consegue explicar a autonomia do Banco Central e seus limites institucionais.",
          ],
          preRequisitos: ["Estrutura e órgãos do Sistema Financeiro Nacional"],
          errosComuns: [
            "Confundir a taxa Selic meta, definida pelo Copom, com a taxa Selic over, efetivamente praticada no mercado.",
            "Achar que o Banco Central controla diretamente os preços, quando na verdade atua sobre a liquidez e as expectativas.",
            "Confundir depósito compulsório com redesconto como instrumentos de política monetária.",
          ],
          criterioDominio:
            "A pessoa explica, com exemplo numérico, como uma alta do depósito compulsório reduz a liquidez bancária e como isso se relaciona com a meta de inflação perseguida pelo Copom.",
          tiposExercicio: ["QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Copom", definicao: "Comitê de Política Monetária, responsável por definir a meta da taxa Selic." },
            { termo: "Depósito compulsório", definicao: "Parcela dos depósitos captados pelos bancos que deve ser recolhida obrigatoriamente ao Banco Central." },
            { termo: "Open market (mercado aberto)", definicao: "Operações de compra e venda de títulos públicos usadas para controlar a liquidez do sistema." },
            { termo: "Regime de metas de inflação", definicao: "Sistema em que a política monetária é conduzida para atingir uma meta de inflação definida pelo CMN." },
          ],
          topicos: [
            { titulo: "Funções do Banco Central do Brasil", descricao: "Emissão de moeda, execução da política monetária e supervisão do sistema financeiro." },
            { titulo: "Instrumentos de política monetária: compulsório, redesconto e open market", descricao: "Como cada instrumento altera a liquidez disponível no sistema bancário." },
            { titulo: "Taxa Selic meta e Selic over", descricao: "A diferença entre a meta definida pelo Copom e a taxa efetivamente praticada." },
            { titulo: "Regime de metas de inflação e o Copom", descricao: "Como a meta de inflação orienta as decisões do comitê." },
            { titulo: "Supervisão prudencial e Basileia", descricao: "As exigências de capital mínimo impostas às instituições financeiras." },
            { titulo: "Autonomia do Banco Central", descricao: "O que muda na condução da política monetária desde a Lei Complementar 179/2021." },
          ],
        },
        {
          titulo: "Produtos e operações bancárias de varejo",
          descricao:
            "Os principais produtos de crédito e de captação oferecidos por bancos de varejo, o Custo Efetivo Total como métrica de comparação, e as diferenças entre conta corrente, poupança e conta salário.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue diferenciar os principais produtos de crédito bancário, como CDC, crédito consignado, cheque especial e capital de giro, quanto a garantias e finalidade.",
            "Consegue explicar o funcionamento do Custo Efetivo Total (CET) na comparação entre ofertas de crédito.",
            "Consegue diferenciar conta corrente, conta poupança e conta salário quanto a regras de movimentação e remuneração.",
            "Consegue explicar as regras de rendimento e tributação da caderneta de poupança.",
          ],
          preRequisitos: ["Banco Central do Brasil e política monetária"],
          errosComuns: [
            "Confundir crédito consignado com crédito pessoal comum quanto à forma de desconto e ao risco para o banco.",
            "Achar que o CET é a mesma coisa que a taxa de juros nominal do contrato.",
            "Não saber que a poupança tem regra de rendimento diferente conforme a Selic esteja acima ou abaixo de determinado patamar.",
          ],
          criterioDominio:
            "A pessoa compara duas ofertas de crédito com taxas nominais diferentes usando o CET, e explica corretamente por que a poupança pode render de forma distinta dependendo do patamar da Selic.",
          tiposExercicio: ["QUESTAO", "PRATICA", "LEITURA"],
          glossario: [
            { termo: "CET (Custo Efetivo Total)", definicao: "Indicador que resume todos os custos de uma operação de crédito em uma taxa anual comparável entre ofertas." },
            { termo: "Crédito consignado", definicao: "Modalidade de crédito com desconto da prestação diretamente na folha de pagamento ou benefício." },
            { termo: "Conta salário", definicao: "Conta usada exclusivamente para o recebimento de salário, com movimentação restrita a esse fim." },
            { termo: "Cheque especial", definicao: "Limite de crédito rotativo associado à conta corrente, disponível para saque a qualquer momento." },
          ],
          topicos: [
            { titulo: "Modalidades de crédito para pessoa física", descricao: "CDC, crédito pessoal, consignado e cheque especial: garantias e finalidades." },
            { titulo: "Modalidades de crédito para pessoa jurídica", descricao: "Capital de giro e desconto de títulos como fontes de financiamento empresarial." },
            { titulo: "Custo Efetivo Total (CET) e comparação de ofertas", descricao: "Como o CET incorpora juros, tarifas e seguros numa única taxa comparável." },
            { titulo: "Conta corrente, conta poupança e conta salário", descricao: "Regras de movimentação e finalidade de cada tipo de conta." },
            { titulo: "Regras de rendimento da poupança", descricao: "Como a remuneração da poupança varia conforme o patamar da Selic." },
            { titulo: "Cartões de crédito e débito: funcionamento e tarifas", descricao: "Diferenças de liquidação e de risco entre os dois tipos de cartão." },
          ],
        },
        {
          titulo: "Meios de pagamento e Sistema de Pagamentos Brasileiro",
          descricao:
            "O funcionamento do Pix, do TED e da compensação interbancária, e o papel do Sistema de Pagamentos Brasileiro (SPB) na liquidação segura de operações financeiras.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue descrever o funcionamento do Pix, incluindo tipos de chave e prazos de liquidação.",
            "Consegue diferenciar TED e Pix quanto a horário de funcionamento, custo e liquidação.",
            "Consegue explicar o papel do SPB na liquidação de operações interbancárias.",
          ],
          preRequisitos: ["Produtos e operações bancárias de varejo"],
          errosComuns: [
            "Achar que o DOC ainda é amplamente utilizado, quando foi praticamente substituído pelo Pix.",
            "Confundir a liquidação em tempo real do Pix com a liquidação em lote de outros sistemas de pagamento.",
            "Não saber diferenciar chave Pix de conta bancária como identificadores de uma transação.",
          ],
          criterioDominio:
            "A pessoa explica corretamente as diferenças operacionais entre Pix e TED e descreve o papel do SPB na compensação interbancária.",
          tiposExercicio: ["QUESTAO", "LEITURA", "FLASHCARD"],
          glossario: [
            { termo: "Pix", definicao: "Sistema de pagamentos instantâneos do Banco Central, com liquidação em poucos segundos, 24 horas por dia." },
            { termo: "SPB", definicao: "Sistema de Pagamentos Brasileiro, conjunto de regras e instituições que processam a compensação e liquidação de pagamentos." },
            { termo: "TED", definicao: "Transferência Eletrônica Disponível, liquidada no mesmo dia dentro do horário bancário." },
            { termo: "Chave Pix", definicao: "Identificador, como CPF, e-mail, telefone ou chave aleatória, que substitui os dados bancários numa transação Pix." },
          ],
          topicos: [
            { titulo: "O Pix: chaves, QR Code e liquidação instantânea", descricao: "Como o Pix processa uma transferência em segundos, a qualquer hora." },
            { titulo: "TED e a liquidação no mesmo dia", descricao: "Janela de funcionamento e custo comparado ao Pix." },
            { titulo: "Evolução histórica: do DOC ao Pix", descricao: "Por que meios de pagamento mais antigos perderam relevância." },
            { titulo: "Papel do SPB na compensação interbancária", descricao: "Como o sistema garante a liquidação segura entre diferentes instituições." },
            { titulo: "Segurança e prevenção a fraudes em meios de pagamento digitais", descricao: "Mecanismos de proteção contra golpes envolvendo Pix e transferências." },
          ],
        },
        {
          titulo: "Mercado de capitais e produtos de investimento",
          descricao:
            "A diferença entre renda fixa e renda variável, os principais produtos de investimento (CDB, LCI/LCA, Tesouro Direto e ações) e o papel do Fundo Garantidor de Créditos.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue diferenciar renda fixa de renda variável quanto a risco, liquidez e forma de remuneração.",
            "Consegue explicar o funcionamento de CDB, LCI/LCA e Tesouro Direto quanto a tributação e garantias.",
            "Consegue descrever o papel da bolsa de valores (B3) na negociação de ações e outros ativos.",
            "Consegue explicar o mecanismo do FGC (Fundo Garantidor de Créditos) e seus limites de cobertura.",
          ],
          preRequisitos: ["Meios de pagamento e Sistema de Pagamentos Brasileiro"],
          errosComuns: [
            "Achar que todo investimento de renda fixa tem garantia do FGC, mesmo quando não tem, como o Tesouro Direto, que tem garantia do Tesouro Nacional.",
            "Confundir a isenção de Imposto de Renda da LCI/LCA para pessoa física com uma isenção geral para pessoa jurídica.",
            "Achar que renda variável garante retorno mínimo, ignorando o risco de mercado envolvido.",
          ],
          criterioDominio:
            "A pessoa compara três produtos de investimento (CDB, LCI e Tesouro Direto) explicando corretamente a tributação, a garantia aplicável a cada um e o perfil de risco associado.",
          tiposExercicio: ["QUESTAO", "LEITURA", "PRATICA"],
          glossario: [
            { termo: "FGC", definicao: "Fundo Garantidor de Créditos, que protege depósitos e investimentos até um limite por CPF e por instituição." },
            { termo: "CDB", definicao: "Certificado de Depósito Bancário, título de renda fixa emitido por bancos para captação de recursos." },
            { termo: "LCI/LCA", definicao: "Letra de Crédito Imobiliário ou do Agronegócio, isentas de Imposto de Renda para pessoa física." },
            { termo: "B3", definicao: "Bolsa de valores oficial do Brasil, responsável pela negociação e liquidação de ativos financeiros." },
          ],
          topicos: [
            { titulo: "Renda fixa x renda variável: risco, liquidez e remuneração", descricao: "Os critérios que definem em qual categoria um investimento se enquadra." },
            { titulo: "CDB, RDB e depósitos a prazo", descricao: "Como bancos captam recursos oferecendo remuneração ao investidor." },
            { titulo: "LCI, LCA e isenção tributária", descricao: "Por que esses títulos são isentos de Imposto de Renda para pessoa física." },
            { titulo: "Tesouro Direto e seus títulos (Selic, prefixado, IPCA+)", descricao: "Diferenças de risco e rentabilidade entre os tipos de título público." },
            { titulo: "Ações, fundos de investimento e a B3", descricao: "Como a bolsa de valores intermedeia a negociação desses ativos." },
            { titulo: "O Fundo Garantidor de Créditos (FGC) e seus limites", descricao: "Quais produtos são cobertos e até qual valor por investidor." },
          ],
        },
      ],
    },
    {
      titulo: "Ética, Compliance e Atualidades do Mercado Financeiro",
      descricao:
        "Ética no serviço público e no setor bancário, prevenção à lavagem de dinheiro, governança e proteção de dados, e o acompanhamento da conjuntura econômica exigido pelas questões de atualidades.",
      nivel: "AVANCADO",
      ordem: 3,
      modulos: [
        {
          titulo: "Ética no serviço público e código de conduta bancária",
          descricao:
            "Distinção entre ética, moral e legalidade, identificação de conflitos de interesse e compreensão do dever de sigilo bancário e suas exceções legais.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue identificar situações de conflito de interesse à luz do código de ética de uma instituição financeira.",
            "Consegue diferenciar ética, moral e legalidade na conduta de um servidor ou empregado público.",
            "Consegue explicar os deveres de sigilo bancário e suas exceções legais.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Achar que uma conduta legal é automaticamente ética, ignorando que as duas dimensões podem divergir.",
            "Não reconhecer conflito de interesse quando ele é indireto, por exemplo, envolvendo parente próximo.",
            "Achar que o sigilo bancário é absoluto e não admite nenhuma exceção judicial ou legal.",
          ],
          criterioDominio:
            "A pessoa analisa três estudos de caso de conduta profissional no setor bancário e classifica corretamente cada um como conflito de interesse, quebra de sigilo indevida ou conduta regular, justificando pela norma aplicável.",
          tiposExercicio: ["QUESTAO", "LEITURA", "PRATICA"],
          glossario: [
            { termo: "Conflito de interesse", definicao: "Situação em que um interesse pessoal pode influenciar indevidamente uma decisão profissional." },
            { termo: "Sigilo bancário", definicao: "Dever legal de proteger as informações financeiras de clientes, com exceções previstas em lei." },
            { termo: "Código de ética", definicao: "Conjunto de princípios e regras de conduta que orientam o comportamento profissional numa instituição." },
            { termo: "Improbidade administrativa", definicao: "Ato que viola os princípios da administração pública, com sanções previstas em lei específica." },
          ],
          topicos: [
            { titulo: "Ética, moral e legalidade: distinções conceituais", descricao: "Por que uma conduta pode ser legal e ainda assim antiética." },
            { titulo: "Princípios da administração pública aplicados ao setor bancário", descricao: "Legalidade, impessoalidade, moralidade, publicidade e eficiência na prática bancária." },
            { titulo: "Sigilo bancário e suas exceções legais", descricao: "Quando uma instituição pode ou deve quebrar o sigilo de um cliente." },
            { titulo: "Conflito de interesse e situações de impedimento", descricao: "Como identificar interesses pessoais que comprometem uma decisão profissional." },
            { titulo: "Código de conduta ética de instituições financeiras", descricao: "Estrutura típica de um código de ética e seu papel na prevenção de desvios." },
          ],
        },
        {
          titulo: "Prevenção à lavagem de dinheiro e ao financiamento do terrorismo (PLD/FT)",
          descricao:
            "As fases da lavagem de dinheiro, os indícios de operações suspeitas segundo critérios do Coaf e as obrigações de uma instituição financeira quanto a monitoramento e comunicação.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue descrever as três fases clássicas da lavagem de dinheiro: colocação, ocultação e integração.",
            "Consegue identificar operações que caracterizam indícios de lavagem de dinheiro conforme critérios do Coaf.",
            "Consegue explicar as obrigações de uma instituição financeira quanto ao monitoramento e à comunicação de operações suspeitas.",
          ],
          preRequisitos: ["Ética no serviço público e código de conduta bancária"],
          errosComuns: [
            "Confundir as fases de colocação e integração, invertendo a ordem do processo de lavagem.",
            "Achar que apenas operações de valor muito alto podem ser suspeitas, ignorando o fracionamento conhecido como smurfing.",
            "Não saber que a comunicação de operação suspeita ao Coaf não exige certeza do ilícito, apenas indício razoável.",
          ],
          criterioDominio:
            "A pessoa analisa um conjunto de transações fictícias e identifica corretamente quais configuram indício de lavagem de dinheiro, explicando em qual fase do processo cada uma se encaixaria.",
          tiposExercicio: ["QUESTAO", "LEITURA", "PRATICA"],
          glossario: [
            { termo: "Coaf", definicao: "Conselho de Controle de Atividades Financeiras, órgão responsável por receber e analisar comunicações de operações suspeitas." },
            { termo: "Fracionamento (smurfing)", definicao: "Técnica de dividir uma operação de valor alto em várias operações menores para evitar detecção." },
            { termo: "Colocação", definicao: "Primeira fase da lavagem de dinheiro, em que o recurso de origem ilícita entra no sistema financeiro." },
            { termo: "Integração", definicao: "Fase final da lavagem de dinheiro, em que o recurso já \"limpo\" retorna à economia formal." },
          ],
          topicos: [
            { titulo: "Conceito e fases da lavagem de dinheiro", descricao: "Colocação, ocultação e integração como etapas do processo." },
            { titulo: "Lei de Lavagem de Dinheiro e o papel do Coaf", descricao: "O marco legal brasileiro e o órgão responsável por analisar comunicações suspeitas." },
            { titulo: "Indícios e tipologias de lavagem no setor bancário", descricao: "Padrões de transação que costumam acender um alerta." },
            { titulo: "Obrigações de identificação do cliente (KYC)", descricao: "O dever de conhecer o cliente antes e durante o relacionamento comercial." },
            { titulo: "Comunicação de operações suspeitas", descricao: "Como e quando uma instituição deve reportar uma operação ao Coaf." },
            { titulo: "Sanções administrativas e penais previstas na legislação", descricao: "As consequências legais para pessoas e instituições envolvidas." },
          ],
        },
        {
          titulo: "Governança corporativa, compliance e proteção de dados (LGPD)",
          descricao:
            "O papel da função de compliance na prevenção de riscos regulatórios, os princípios da LGPD aplicados a dados bancários e a avaliação de conformidade de práticas concretas de tratamento de dados.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue explicar o papel de uma função de compliance na prevenção de riscos regulatórios em uma instituição financeira.",
            "Consegue identificar os princípios da LGPD aplicáveis ao tratamento de dados de clientes bancários.",
            "Consegue avaliar se uma prática de tratamento de dados pessoais está em conformidade com a LGPD, dado um cenário concreto.",
          ],
          preRequisitos: ["Prevenção à lavagem de dinheiro e ao financiamento do terrorismo (PLD/FT)"],
          errosComuns: [
            "Confundir compliance com auditoria interna, tratando as duas funções como idênticas.",
            "Achar que a LGPD proíbe qualquer compartilhamento de dados, ignorando as bases legais que autorizam o tratamento.",
            "Não identificar o encarregado de dados (DPO) como ponto de contato obrigatório para titulares de dados.",
          ],
          criterioDominio:
            "A pessoa avalia um cenário de compartilhamento de dados de clientes entre instituições e determina se há violação da LGPD, indicando a base legal correta que deveria ter sido usada.",
          tiposExercicio: ["QUESTAO", "LEITURA", "PRATICA"],
          glossario: [
            { termo: "LGPD", definicao: "Lei Geral de Proteção de Dados, que regula o tratamento de dados pessoais no Brasil." },
            { termo: "Compliance", definicao: "Função responsável por garantir que a instituição cumpra leis, normas regulatórias e políticas internas." },
            { termo: "DPO (encarregado de dados)", definicao: "Pessoa designada para ser o canal de comunicação entre a organização, os titulares de dados e a autoridade reguladora." },
            { termo: "Base legal (LGPD)", definicao: "Fundamento jurídico que autoriza o tratamento de um dado pessoal, como consentimento ou execução de contrato." },
          ],
          topicos: [
            { titulo: "Governança corporativa e as três linhas de defesa", descricao: "Como negócio, controles internos e auditoria se organizam para gerir riscos." },
            { titulo: "A função de compliance em instituições financeiras", descricao: "Prevenção, monitoramento e resposta a riscos regulatórios." },
            { titulo: "Princípios da LGPD: finalidade, necessidade e transparência", descricao: "Os limites que orientam qualquer tratamento de dado pessoal." },
            { titulo: "Bases legais para tratamento de dados pessoais", descricao: "Consentimento, execução de contrato, obrigação legal e demais hipóteses previstas na lei." },
            { titulo: "O papel do encarregado de dados (DPO) e direitos dos titulares", descricao: "Como um titular de dados pode exercer seus direitos junto à instituição." },
          ],
        },
        {
          titulo: "Conjuntura econômica e atualidades do mercado financeiro",
          descricao:
            "Leitura de indicadores macroeconômicos, acompanhamento das decisões do Copom e do boletim Focus, e avaliação do impacto de eventos econômicos recentes sobre o setor bancário.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue interpretar indicadores macroeconômicos, como IPCA, PIB, taxa de câmbio e taxa de desemprego, no contexto de uma questão de atualidades.",
            "Consegue relacionar decisões recentes do Copom às expectativas de mercado veiculadas no boletim Focus.",
            "Consegue avaliar o impacto de um evento econômico noticiado sobre o setor bancário e o mercado de crédito.",
          ],
          preRequisitos: ["Governança corporativa, compliance e proteção de dados (LGPD)"],
          errosComuns: [
            "Estudar apenas teoria e ignorar o acompanhamento de notícias econômicas recentes, essencial para questões de atualidades.",
            "Confundir o IPCA, índice oficial de inflação, com outros índices de preços menos usados em prova, como o IGP-M.",
            "Não relacionar as decisões de política monetária às expectativas divulgadas no boletim Focus.",
          ],
          criterioDominio:
            "A pessoa lê uma notícia econômica recente e explica corretamente seu impacto sobre pelo menos dois indicadores, como Selic e crédito bancário, citando o mecanismo de transmissão envolvido.",
          tiposExercicio: ["LEITURA", "QUESTAO", "PRATICA"],
          glossario: [
            { termo: "IPCA", definicao: "Índice Nacional de Preços ao Consumidor Amplo, referência oficial de inflação no regime de metas." },
            { termo: "Boletim Focus", definicao: "Relatório semanal do Banco Central com as expectativas de mercado para os principais indicadores econômicos." },
            { termo: "PIB", definicao: "Produto Interno Bruto, soma de todos os bens e serviços produzidos em um país em determinado período." },
            { termo: "Câmbio flutuante", definicao: "Regime cambial em que a taxa de câmbio é determinada pelo mercado, sem intervenção fixa do governo." },
          ],
          topicos: [
            { titulo: "Principais indicadores macroeconômicos cobrados em prova", descricao: "IPCA, PIB, câmbio e taxa de desemprego como termômetros da economia." },
            { titulo: "O boletim Focus e as expectativas de mercado", descricao: "Como o mercado projeta inflação, câmbio e Selic para os próximos períodos." },
            { titulo: "Relação entre Selic, inflação e crédito bancário", descricao: "O mecanismo de transmissão da política monetária até o crédito ao consumidor." },
            { titulo: "Conjuntura do sistema bancário brasileiro recente", descricao: "Tendências de concentração, digitalização e concorrência no setor." },
            { titulo: "Tendências: open finance, bancarização digital e sustentabilidade (ASG)", descricao: "Movimentos recentes que vêm remodelando a relação entre bancos e clientes." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Um resumo esquematizado da estrutura do SFN com os órgãos normativos e supervisores e suas competências (conhecimentos bancários).",
    "Uma planilha comparativa de amortização SAC x Price para um financiamento simulado, com gráfico da evolução do saldo devedor (matemática financeira).",
    "Uma redação nos moldes de correspondência oficial, como um memorando, sobre um caso fictício de atendimento bancário (língua portuguesa).",
    "Um banco de questões comentadas de interpretação de texto e gramática normativa, resolvido e revisado por matéria (língua portuguesa).",
    "Um estudo de caso de PLD/FT com identificação das fases de lavagem de dinheiro em um conjunto de transações fictícias (ética e compliance).",
    "Uma simulação de prova cronometrada, misturando questões dos quatro eixos, com análise do desempenho por assunto (revisão integrada).",
  ],
};

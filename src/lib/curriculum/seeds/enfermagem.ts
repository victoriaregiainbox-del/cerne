import type { CurriculoBlueprint } from "../schema";

export const slug = "enfermagem";
export const aliases = [
  "enfermagem",
  "curso de enfermagem",
  "técnico em enfermagem",
  "tecnico em enfermagem",
  "auxiliar de enfermagem",
  "graduação em enfermagem",
  "graduacao em enfermagem",
  "faculdade de enfermagem",
  "estudar enfermagem",
  "fundamentos de enfermagem",
  "enfermagem básica",
  "enfermagem basica",
  "semiologia e semiotécnica",
  "semiologia e semiotecnica",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "Enfermagem",
  descricao:
    "Trilha técnica e aprofundada para quem estuda para se tornar profissional de enfermagem: parte da anatomofisiologia e dos fundamentos históricos e legais da profissão, avança pela semiologia e pelas técnicas de enfermagem, cobre farmacologia e administração segura de medicamentos, e fecha em biossegurança, ética profissional e segurança do paciente.",
  area: "Enfermagem",
  eixos: [
    {
      titulo: "Fundamentos de enfermagem e anatomofisiologia humana",
      descricao:
        "A base da profissão: sua história, sua estrutura legal, e o funcionamento normal dos principais sistemas do corpo humano que sustentam toda avaliação e todo cuidado de enfermagem.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Fundamentos históricos e filosóficos da enfermagem",
          descricao:
            "A evolução da enfermagem como profissão, da atuação de Florence Nightingale até a enfermagem contemporânea baseada em evidências, e a estrutura legal que define quem faz o quê dentro da equipe de enfermagem.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 180,
          objetivosAprendizagem: [
            "Consegue descrever a evolução histórica da enfermagem como profissão, desde Florence Nightingale até a enfermagem moderna baseada em evidências.",
            "Consegue diferenciar as atribuições do enfermeiro, do técnico e do auxiliar de enfermagem conforme a Lei do Exercício Profissional.",
            "Consegue explicar como pelo menos duas teorias de enfermagem influenciam a prática assistencial atual.",
            "Consegue identificar os principais campos de atuação do profissional de enfermagem no sistema de saúde.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Confundir as atribuições privativas do enfermeiro com as atribuições do técnico de enfermagem.",
            "Achar que a enfermagem é apenas uma atividade auxiliar da medicina, sem corpo teórico e legal próprio.",
            "Desconhecer a existência da Lei do Exercício Profissional de Enfermagem e seu decreto regulamentador.",
          ],
          criterioDominio:
            "A pessoa explica corretamente a divisão de atribuições entre enfermeiro, técnico e auxiliar de enfermagem citando a base legal, e situa pelo menos duas teorias de enfermagem no contexto histórico da profissão.",
          tiposExercicio: ["LEITURA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Enfermagem", definicao: "Profissão da área da saúde dedicada ao cuidado do ser humano de forma integral, com corpo teórico, legal e ético próprios." },
            { termo: "Florence Nightingale", definicao: "Enfermeira britânica considerada fundadora da enfermagem moderna, pioneira no uso de estatística e higiene para reduzir mortalidade hospitalar." },
            { termo: "Lei do Exercício Profissional", definicao: "Lei 7.498/1986, que regulamenta o exercício da enfermagem no Brasil e define as atribuições de cada categoria da equipe." },
            { termo: "Teoria de enfermagem", definicao: "Conjunto organizado de conceitos que orienta a prática, o ensino e a pesquisa em enfermagem, como as teorias de Nightingale, Orem e Roy." },
            { termo: "Atribuição privativa", definicao: "Atividade que a legislação reserva exclusivamente a uma categoria profissional, como certos procedimentos exclusivos do enfermeiro." },
          ],
          topicos: [
            { titulo: "Origens históricas da enfermagem moderna", descricao: "O contexto que transformou o cuidado informal em profissão estruturada." },
            { titulo: "Florence Nightingale e a profissionalização do cuidado", descricao: "Contribuições de Nightingale para higiene hospitalar, estatística e formação de enfermeiras." },
            { titulo: "Níveis da equipe de enfermagem: enfermeiro, técnico e auxiliar", descricao: "Diferenças de formação e de atribuições legais entre as três categorias." },
            { titulo: "A Lei do Exercício Profissional e seu decreto regulamentador", descricao: "O que a lei estabelece como competência de cada categoria da equipe." },
            { titulo: "Principais teorias de enfermagem", descricao: "Panorama de teorias como autocuidado, adaptação e necessidades humanas básicas." },
            { titulo: "Campos de atuação do enfermeiro no SUS e na saúde suplementar", descricao: "Onde e como o profissional de enfermagem atua além do ambiente hospitalar." },
          ],
        },
        {
          titulo: "Anatomia e fisiologia dos sistemas cardiovascular e respiratório",
          descricao:
            "A estrutura e o funcionamento normal do coração, dos vasos sanguíneos e do aparelho respiratório, base para compreender qualquer avaliação clínica desses sistemas.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue descrever o trajeto do sangue pela circulação sistêmica e pulmonar, nomeando as câmaras cardíacas e os grandes vasos envolvidos.",
            "Consegue relacionar a mecânica ventilatória de inspiração e expiração com as estruturas do sistema respiratório.",
            "Consegue explicar a relação entre frequência cardíaca, débito cardíaco e perfusão tecidual.",
            "Consegue localizar os focos de ausculta cardíaca e os principais ruídos respiratórios normais.",
          ],
          preRequisitos: ["Fundamentos históricos e filosóficos da enfermagem"],
          errosComuns: [
            "Confundir a direção do sangue na circulação pulmonar com a da circulação sistêmica.",
            "Achar que o átrio esquerdo recebe sangue venoso, quando na verdade recebe sangue oxigenado vindo dos pulmões.",
            "Não relacionar uma frequência respiratória alterada com possíveis quadros de hipóxia.",
          ],
          criterioDominio:
            "A pessoa descreve de memória o trajeto completo do sangue pelas quatro câmaras cardíacas e pela circulação pulmonar, associando corretamente cada fase ao processo de oxigenação.",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Débito cardíaco", definicao: "Volume de sangue bombeado pelo coração por minuto, resultado da frequência cardíaca multiplicada pelo volume sistólico." },
            { termo: "Perfusão tecidual", definicao: "Chegada de sangue oxigenado aos tecidos em quantidade suficiente para manter seu metabolismo." },
            { termo: "Hematose", definicao: "Troca gasosa que ocorre nos alvéolos pulmonares, na qual o sangue capta oxigênio e libera gás carbônico." },
            { termo: "Miocárdio", definicao: "Camada muscular do coração, responsável pela força de contração que bombeia o sangue." },
            { termo: "Alvéolo pulmonar", definicao: "Estrutura microscópica dos pulmões onde ocorre a troca de gases entre o ar e o sangue." },
          ],
          topicos: [
            { titulo: "Anatomia do coração e dos grandes vasos", descricao: "Câmaras cardíacas, válvulas e os principais vasos que entram e saem do coração." },
            { titulo: "Ciclo cardíaco e bulhas cardíacas", descricao: "Sequência de sístole e diástole e a origem dos sons cardíacos normais." },
            { titulo: "Circulação sistêmica e circulação pulmonar", descricao: "Os dois grandes circuitos de circulação do sangue e como se conectam no coração." },
            { titulo: "Anatomia das vias aéreas superiores e inferiores", descricao: "Estruturas que o ar percorre desde as narinas até os alvéolos." },
            { titulo: "Mecânica da ventilação pulmonar", descricao: "O papel do diafragma e dos músculos intercostais na inspiração e na expiração." },
            { titulo: "Trocas gasosas e transporte de oxigênio", descricao: "Como o oxigênio chega ao sangue e como o gás carbônico é eliminado." },
          ],
        },
        {
          titulo: "Anatomia e fisiologia dos sistemas digestório, renal e tegumentar",
          descricao:
            "O funcionamento do trato gastrointestinal, do sistema urinário e da pele, incluindo os processos de digestão, formação da urina e proteção corporal.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue descrever o trajeto do bolo alimentar pelo trato gastrointestinal, nomeando os órgãos envolvidos na digestão e na absorção.",
            "Consegue explicar o processo de formação da urina no néfron, da filtração glomerular até a excreção.",
            "Consegue relacionar as camadas da pele com suas funções de proteção, termorregulação e sensibilidade.",
            "Consegue identificar sinais gerais associados a alterações do funcionamento renal e digestório.",
          ],
          preRequisitos: ["Anatomia e fisiologia dos sistemas cardiovascular e respiratório"],
          errosComuns: [
            "Confundir os termos \"diurese\" e \"micção\" ao descrever a eliminação de urina.",
            "Achar que a reabsorção tubular renal é um processo passivo e sem seletividade.",
            "Não diferenciar epiderme de derme ao descrever a localização de uma alteração de pele.",
          ],
          criterioDominio:
            "A pessoa descreve corretamente o percurso do alimento pelo tubo digestivo e o processo de filtração e reabsorção renal, e localiza corretamente as camadas da pele em um diagrama.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Néfron", definicao: "Unidade funcional do rim, responsável pela filtração do sangue e formação da urina." },
            { termo: "Filtração glomerular", definicao: "Primeira etapa da formação da urina, na qual o plasma sanguíneo é filtrado nos glomérulos renais." },
            { termo: "Peristaltismo", definicao: "Movimento ondulatório da musculatura do tubo digestivo que empurra o bolo alimentar adiante." },
            { termo: "Epiderme", definicao: "Camada mais externa da pele, avascular, responsável pela barreira contra agentes externos." },
            { termo: "Derme", definicao: "Camada da pele abaixo da epiderme, rica em vasos sanguíneos, terminações nervosas e anexos cutâneos." },
          ],
          topicos: [
            { titulo: "Anatomia do trato gastrointestinal", descricao: "Órgãos do tubo digestivo, da boca ao intestino grosso, e suas funções específicas." },
            { titulo: "Fisiologia da digestão e absorção de nutrientes", descricao: "Como enzimas e movimentos digestivos transformam o alimento em nutrientes absorvíveis." },
            { titulo: "Anatomia do sistema urinário", descricao: "Rins, ureteres, bexiga e uretra, e o percurso da urina até a eliminação." },
            { titulo: "Formação da urina: filtração, reabsorção e secreção", descricao: "As três etapas que ocorrem no néfron para formar a urina final." },
            { titulo: "Camadas da pele e anexos cutâneos", descricao: "Epiderme, derme e hipoderme, além de pelos, unhas e glândulas." },
            { titulo: "Funções da pele na homeostase corporal", descricao: "O papel da pele na termorregulação, proteção e percepção sensorial." },
          ],
        },
        {
          titulo: "Processo de enfermagem e sistematização da assistência (SAE)",
          descricao:
            "O método de trabalho que organiza o cuidado de enfermagem em etapas: coleta de dados, diagnóstico, planejamento, implementação e avaliação.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue descrever as cinco etapas do processo de enfermagem conforme a resolução do COFEN que regulamenta a SAE.",
            "Consegue formular um diagnóstico de enfermagem a partir de dados coletados em um histórico de enfermagem.",
            "Consegue elaborar um plano de cuidados com prescrições de enfermagem coerentes com o diagnóstico levantado.",
            "Consegue diferenciar um diagnóstico de enfermagem de um diagnóstico médico.",
          ],
          preRequisitos: ["Anatomia e fisiologia dos sistemas digestório, renal e tegumentar"],
          errosComuns: [
            "Confundir diagnóstico de enfermagem com diagnóstico médico ao registrar um caso.",
            "Pular a etapa de coleta de dados e partir direto para a prescrição de cuidados.",
            "Escrever prescrições de enfermagem vagas, sem frequência, via ou critério de avaliação definidos.",
          ],
          criterioDominio:
            "Dado um caso clínico simulado, a pessoa realiza as cinco etapas do processo de enfermagem, produzindo pelo menos dois diagnósticos de enfermagem e um plano de cuidados coerente com eles.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "SAE", definicao: "Sistematização da Assistência de Enfermagem, o método que organiza o cuidado em etapas sequenciais e documentadas." },
            { termo: "Diagnóstico de enfermagem", definicao: "Julgamento clínico sobre a resposta de uma pessoa a um problema de saúde real ou potencial, usado para guiar o cuidado de enfermagem." },
            { termo: "Histórico de enfermagem", definicao: "Etapa de coleta sistemática de dados subjetivos e objetivos sobre a pessoa cuidada." },
            { termo: "Prescrição de enfermagem", definicao: "Conjunto de ações de cuidado planejadas pelo enfermeiro para atingir um resultado esperado." },
            { termo: "Taxonomia NANDA-I", definicao: "Sistema de classificação padronizado de diagnósticos de enfermagem usado internacionalmente." },
          ],
          topicos: [
            { titulo: "As cinco etapas do processo de enfermagem", descricao: "Coleta de dados, diagnóstico, planejamento, implementação e avaliação." },
            { titulo: "Coleta de dados e histórico de enfermagem", descricao: "Técnicas de entrevista e exame físico para reunir dados subjetivos e objetivos." },
            { titulo: "Diagnósticos de enfermagem e taxonomia NANDA-I", descricao: "Estrutura de um diagnóstico de enfermagem e como escolher o rótulo apropriado." },
            { titulo: "Planejamento e prescrição de enfermagem", descricao: "Como transformar um diagnóstico em metas e ações de cuidado concretas." },
            { titulo: "Implementação do plano de cuidados", descricao: "Execução das ações planejadas e ajuste conforme a resposta da pessoa cuidada." },
            { titulo: "Avaliação e evolução de enfermagem", descricao: "Como verificar se as metas foram atingidas e registrar a evolução do caso." },
          ],
        },
      ],
    },
    {
      titulo: "Semiologia e semiotécnica em enfermagem",
      descricao:
        "As habilidades de avaliação e de técnica que sustentam o cuidado direto: sinais vitais, exame físico, higiene, mobilização, curativos, sondagens e o registro correto de tudo isso.",
      nivel: "INTERMEDIARIO",
      ordem: 1,
      modulos: [
        {
          titulo: "Sinais vitais e exame físico geral",
          descricao:
            "A técnica correta de aferição de temperatura, pulso, respiração e pressão arterial, e as manobras de inspeção, palpação, percussão e ausculta do exame físico geral.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue aferir corretamente temperatura, pulso, respiração e pressão arterial, seguindo a técnica padronizada para cada sinal vital.",
            "Consegue identificar os valores de referência normais dos sinais vitais para diferentes faixas etárias.",
            "Consegue realizar as técnicas de inspeção, palpação, percussão e ausculta em um exame físico geral.",
            "Consegue registrar os achados do exame físico utilizando a terminologia técnica adequada.",
          ],
          preRequisitos: ["Processo de enfermagem e sistematização da assistência (SAE)"],
          errosComuns: [
            "Medir a pressão arterial com o manguito de tamanho inadequado para o braço da pessoa avaliada.",
            "Contar a frequência respiratória por tempo insuficiente ou de forma perceptível para a pessoa observada.",
            "Confundir bradicardia com bradipneia ao registrar um sinal vital alterado.",
          ],
          criterioDominio:
            "A pessoa realiza a aferição completa dos quatro sinais vitais em um manequim ou colega, dentro da técnica correta, e registra os valores usando a terminologia adequada, como taquicardia ou hipotensão.",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Sinais vitais", definicao: "Conjunto de medidas fisiológicas básicas: temperatura, pulso, frequência respiratória e pressão arterial." },
            { termo: "Taquicardia", definicao: "Frequência cardíaca acima do valor de referência esperado para a idade." },
            { termo: "Bradipneia", definicao: "Frequência respiratória abaixo do valor de referência esperado para a idade." },
            { termo: "Hipertensão arterial", definicao: "Pressão arterial persistentemente acima dos valores de referência considerados normais." },
            { termo: "Ausculta", definicao: "Técnica de exame físico que consiste em ouvir sons internos do corpo, geralmente com estetoscópio." },
          ],
          topicos: [
            { titulo: "Técnica de aferição da temperatura corporal", descricao: "Locais de mensuração e cuidados para um valor confiável." },
            { titulo: "Técnica de verificação do pulso e frequência cardíaca", descricao: "Pontos de palpação de pulso e características a observar além da frequência." },
            { titulo: "Técnica de avaliação da frequência respiratória", descricao: "Como contar a respiração sem alterar o padrão observado." },
            { titulo: "Técnica de aferição da pressão arterial", descricao: "Escolha do manguito, posicionamento e fontes comuns de erro na medida." },
            { titulo: "Inspeção, palpação, percussão e ausculta", descricao: "As quatro técnicas básicas do exame físico e a ordem em que costumam ser aplicadas." },
            { titulo: "Valores de referência dos sinais vitais por faixa etária", descricao: "Diferenças esperadas entre recém-nascidos, crianças, adultos e idosos." },
          ],
        },
        {
          titulo: "Técnicas de enfermagem I: higiene, mobilização e posicionamento",
          descricao:
            "Os procedimentos de higiene corporal, os decúbitos terapêuticos e a mecânica corporal envolvida na movimentação segura de uma pessoa acamada.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue realizar a técnica de banho no leito respeitando a sequência de limpeza da região mais limpa para a mais suja.",
            "Consegue posicionar uma pessoa acamada nos decúbitos dorsal, lateral, ventral e de Fowler, prevenindo lesão por pressão.",
            "Consegue aplicar a técnica correta de mudança de decúbito e mobilização no leito preservando a própria mecânica corporal.",
            "Consegue identificar as áreas de maior risco para lesão por pressão em cada decúbito adotado.",
          ],
          preRequisitos: ["Sinais vitais e exame físico geral"],
          errosComuns: [
            "Movimentar uma pessoa acamada sem usar a mecânica corporal correta, sobrecarregando a própria coluna.",
            "Manter a pessoa em um único decúbito por tempo prolongado sem programar mudança de posição.",
            "Usar fricção excessiva ao secar a pele durante o banho, aumentando o risco de lesão por cisalhamento.",
          ],
          criterioDominio:
            "A pessoa realiza a mudança de decúbito e o posicionamento correto em um manequim, aplicando a mecânica corporal adequada e identificando as áreas de risco para lesão por pressão em cada posição.",
          tiposExercicio: ["PRATICA", "QUESTAO"],
          glossario: [
            { termo: "Decúbito dorsal", definicao: "Posição em que a pessoa permanece deitada de costas, com a face voltada para cima." },
            { termo: "Decúbito de Fowler", definicao: "Posição semissentada, com a cabeceira elevada entre 45 e 90 graus." },
            { termo: "Mecânica corporal", definicao: "Conjunto de princípios de postura e movimento usados para reduzir esforço e prevenir lesão ao mobilizar uma pessoa." },
            { termo: "Lesão por pressão", definicao: "Dano localizado na pele e/ou tecido subjacente, geralmente sobre uma proeminência óssea, causado por pressão prolongada." },
            { termo: "Cisalhamento", definicao: "Força que atua paralelamente à pele, deslocando camadas de tecido entre si e favorecendo lesão." },
          ],
          topicos: [
            { titulo: "Banho no leito e higiene corporal", descricao: "Sequência e cuidados do banho em pessoa acamada, do mais limpo ao mais contaminado." },
            { titulo: "Decúbitos e posicionamento terapêutico", descricao: "Decúbito dorsal, lateral, ventral e de Fowler, e suas indicações." },
            { titulo: "Mudança de decúbito e prevenção de lesão por pressão", descricao: "Frequência de mudança e áreas de maior risco em cada posição." },
            { titulo: "Mecânica corporal na movimentação de pacientes", descricao: "Princípios de postura que protegem a coluna do profissional durante a mobilização." },
            { titulo: "Uso de dispositivos auxiliares de mobilização", descricao: "Lençol móvel, prancha de transferência e outros equipamentos que reduzem esforço físico." },
          ],
        },
        {
          titulo: "Técnicas de enfermagem II: curativos, sondagens e oxigenoterapia",
          descricao:
            "Procedimentos técnicos que exigem assepsia rigorosa: realização de curativos, sondagem vesical e nasogástrica, e administração de oxigênio por diferentes dispositivos.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue realizar a técnica de curativo simples aplicando corretamente os princípios de assepsia.",
            "Consegue descrever as etapas da sondagem vesical de alívio e de demora, indicando os cuidados de assepsia envolvidos.",
            "Consegue explicar as diferentes formas de oxigenoterapia, como cateter nasal e máscara, e seus respectivos fluxos indicados.",
            "Consegue identificar sinais de complicação em um curativo ou sondagem, como os sinais flogísticos.",
          ],
          preRequisitos: ["Técnicas de enfermagem I: higiene, mobilização e posicionamento"],
          errosComuns: [
            "Realizar um curativo sem seguir a técnica asséptica, contaminando o material estéril.",
            "Confundir sondagem de alívio com sondagem de demora quanto à indicação e ao tempo de permanência do dispositivo.",
            "Ajustar o fluxo de oxigênio sem considerar o dispositivo utilizado, gerando ressecamento de mucosas ou fluxo insuficiente.",
          ],
          criterioDominio:
            "A pessoa realiza um curativo simples com técnica asséptica correta em um simulador, e descreve corretamente a diferença entre sondagem de alívio e de demora, incluindo os cuidados de assepsia de cada uma.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Assepsia", definicao: "Conjunto de medidas que impedem a introdução de microrganismos em um ambiente ou material previamente livre deles." },
            { termo: "Sinais flogísticos", definicao: "Sinais clássicos de inflamação: calor, rubor, edema, dor e perda de função no local afetado." },
            { termo: "Sondagem vesical de demora", definicao: "Introdução de sonda na bexiga que permanece instalada por período prolongado, conectada a um sistema coletor fechado." },
            { termo: "Cateter nasal de oxigênio", definicao: "Dispositivo de baixo fluxo usado para administrar oxigênio suplementar pelas narinas." },
            { termo: "Débito urinário", definicao: "Volume de urina eliminado em determinado período, usado como parâmetro de avaliação clínica." },
          ],
          topicos: [
            { titulo: "Princípios de assepsia e antissepsia em curativos", descricao: "Diferença entre limpar, desinfetar e manter um campo estéril." },
            { titulo: "Tipos de curativo e coberturas", descricao: "Curativo simples, oclusivo e coberturas especiais conforme o tipo de ferida." },
            { titulo: "Sondagem vesical de alívio e de demora", descricao: "Indicações, técnica e cuidados de cada tipo de sondagem vesical." },
            { titulo: "Sondagem nasogástrica e nasoentérica", descricao: "Finalidades da sondagem digestiva e cuidados na sua instalação e manutenção." },
            { titulo: "Oxigenoterapia: dispositivos e fluxos", descricao: "Cateter nasal, máscara simples e máscara com reservatório, e o fluxo indicado para cada um." },
            { titulo: "Identificação de sinais de complicação", descricao: "Como reconhecer sinais flogísticos e outras intercorrências em curativos e sondagens." },
          ],
        },
        {
          titulo: "Registro, anotação de enfermagem e comunicação com a equipe",
          descricao:
            "Como documentar corretamente o cuidado prestado no prontuário e como transmitir informações relevantes de forma estruturada entre membros da equipe.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 180,
          objetivosAprendizagem: [
            "Consegue redigir uma anotação de enfermagem completa, objetiva e cronológica sobre um cuidado prestado.",
            "Consegue aplicar o método SBAR para transmitir informações relevantes durante a passagem de plantão.",
            "Consegue identificar as informações que obrigatoriamente devem constar no prontuário conforme exigências legais e éticas.",
            "Consegue diferenciar um registro descritivo objetivo de uma opinião pessoal não fundamentada no prontuário.",
          ],
          preRequisitos: ["Técnicas de enfermagem II: curativos, sondagens e oxigenoterapia"],
          errosComuns: [
            "Registrar anotações vagas, como \"paciente bem\", sem detalhar os dados objetivos observados.",
            "Rasurar ou apagar um registro em vez de seguir o procedimento correto de correção de anotação.",
            "Omitir o horário exato da administração de um cuidado ou medicamento no registro.",
          ],
          criterioDominio:
            "A pessoa redige uma anotação de enfermagem completa a partir de um caso simulado, incluindo dados objetivos, horário e assinatura, e realiza uma passagem de plantão estruturada usando o método SBAR.",
          tiposExercicio: ["PRATICA", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Prontuário", definicao: "Documento único que reúne todas as informações de saúde de uma pessoa, com valor legal e clínico." },
            { termo: "Anotação de enfermagem", definicao: "Registro cronológico e objetivo dos cuidados prestados e das observações feitas pela equipe de enfermagem." },
            { termo: "SBAR", definicao: "Método estruturado de comunicação (Situação, Background, Avaliação, Recomendação) usado para transmitir informações clínicas de forma clara." },
            { termo: "Passagem de plantão", definicao: "Momento de transferência de responsabilidade e de informação entre equipes que se revezam no cuidado." },
            { termo: "Evolução de enfermagem", definicao: "Registro que resume o estado da pessoa cuidada e a resposta dela ao cuidado ao longo de um período." },
          ],
          topicos: [
            { titulo: "Princípios da anotação de enfermagem", descricao: "Objetividade, clareza e cronologia como pilares de um bom registro." },
            { titulo: "Estrutura do prontuário do paciente", descricao: "Quais seções compõem o prontuário e o que cada uma deve conter." },
            { titulo: "O método SBAR na comunicação entre equipe", descricao: "Como estruturar uma comunicação clínica completa em poucas frases." },
            { titulo: "Passagem de plantão estruturada", descricao: "O que não pode faltar ao transferir a responsabilidade de um caso para outro profissional." },
            { titulo: "Aspectos legais do registro em prontuário", descricao: "Por que o prontuário tem valor legal e o que isso exige do registro." },
            { titulo: "Correção de erros de registro", descricao: "O procedimento correto para corrigir uma anotação sem apagar o registro original." },
          ],
        },
      ],
    },
    {
      titulo: "Farmacologia e administração segura de medicamentos",
      descricao:
        "Os princípios de ação dos medicamentos, o cálculo seguro de doses e diluições, as vias e técnicas de administração, e o reconhecimento de reações adversas.",
      nivel: "INTERMEDIARIO",
      ordem: 2,
      modulos: [
        {
          titulo: "Princípios de farmacologia aplicada à enfermagem",
          descricao:
            "Os conceitos básicos de farmacocinética e farmacodinâmica, os fatores que alteram a resposta a um medicamento, e os certos da administração segura.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue diferenciar farmacocinética de farmacodinâmica com exemplos práticos.",
            "Consegue descrever as quatro fases da farmacocinética: absorção, distribuição, metabolismo e excreção.",
            "Consegue explicar os fatores que influenciam a resposta individual a um medicamento, como idade, função renal e hepática, e interações.",
            "Consegue listar os certos da administração de medicamentos usados como checagem de segurança.",
          ],
          preRequisitos: ["Registro, anotação de enfermagem e comunicação com a equipe"],
          errosComuns: [
            "Confundir efeito terapêutico com efeito colateral ao descrever a ação de um medicamento.",
            "Ignorar a função renal e hepática da pessoa ao considerar o risco de acúmulo de um medicamento.",
            "Achar que os certos da administração de medicamentos se resumem à dose e ao horário.",
          ],
          criterioDominio:
            "A pessoa explica corretamente as quatro fases da farmacocinética de um medicamento dado como exemplo, e lista os certos da administração medicamentosa sem consultar material de apoio.",
          tiposExercicio: ["LEITURA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Farmacocinética", definicao: "Estudo do que o corpo faz com o medicamento: absorção, distribuição, metabolismo e excreção." },
            { termo: "Farmacodinâmica", definicao: "Estudo do que o medicamento faz com o corpo, incluindo seu mecanismo de ação." },
            { termo: "Meia-vida plasmática", definicao: "Tempo necessário para que a concentração plasmática de um medicamento caia pela metade." },
            { termo: "Biodisponibilidade", definicao: "Fração de um medicamento administrado que efetivamente chega à circulação sanguínea em forma ativa." },
            { termo: "Interação medicamentosa", definicao: "Alteração no efeito de um medicamento causada pela presença de outro fármaco, alimento ou substância." },
          ],
          topicos: [
            { titulo: "Farmacocinética: absorção, distribuição, metabolismo e excreção", descricao: "O caminho de um medicamento dentro do corpo desde a administração até a eliminação." },
            { titulo: "Farmacodinâmica e mecanismos de ação", descricao: "Como um medicamento produz seu efeito nas células e tecidos-alvo." },
            { titulo: "Fatores que alteram a resposta a medicamentos", descricao: "Idade, peso, função renal e hepática, e variabilidade individual." },
            { titulo: "Os certos da administração segura de medicamentos", descricao: "Paciente certo, medicamento certo, dose certa, via certa, hora certa, entre outros certos ampliados." },
            { titulo: "Reações adversas e efeitos colaterais", descricao: "Diferença entre um efeito colateral esperado e uma reação adversa que exige intervenção." },
            { titulo: "Interações medicamentosas mais relevantes", descricao: "Combinações de medicamentos que exigem atenção redobrada da equipe de enfermagem." },
          ],
        },
        {
          titulo: "Cálculo de doses e diluição de medicamentos",
          descricao:
            "As operações matemáticas que garantem que a dose administrada seja exatamente a prescrita: conversão de unidades, cálculo de dose e de gotejamento de infusões.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue calcular a dose correta de um medicamento a partir da prescrição e da apresentação disponível.",
            "Consegue converter unidades de medida como mg, mcg, g, mL e UI necessárias para o cálculo de doses.",
            "Consegue calcular o gotejamento de uma infusão intravenosa em gotas por minuto e em microgotas por minuto.",
            "Consegue identificar uma prescrição com dose incompatível com a faixa terapêutica esperada para o medicamento.",
          ],
          preRequisitos: ["Princípios de farmacologia aplicada à enfermagem"],
          errosComuns: [
            "Errar a conversão entre miligramas e microgramas ao calcular uma dose.",
            "Calcular o gotejamento usando a fórmula de macrogotas quando o equipo disponível é de microgotas.",
            "Não conferir a concentração da apresentação do medicamento antes de calcular o volume a administrar.",
          ],
          criterioDominio:
            "A pessoa resolve corretamente uma bateria de pelo menos cinco problemas de cálculo de dose e de gotejamento, incluindo conversão de unidades, sem erro.",
          tiposExercicio: ["PRATICA", "QUESTAO"],
          glossario: [
            { termo: "Gotejamento", definicao: "Velocidade de infusão de um soro ou medicamento intravenoso, expressa em gotas por minuto." },
            { termo: "Macrogotas", definicao: "Unidade de gotejamento em que cada mililitro corresponde, em média, a 20 gotas." },
            { termo: "Microgotas", definicao: "Unidade de gotejamento em que cada mililitro corresponde a 60 microgotas, usada para infusões mais precisas." },
            { termo: "Concentração de solução", definicao: "Quantidade de substância ativa presente em determinado volume de solução." },
            { termo: "Diluição", definicao: "Processo de reduzir a concentração de um medicamento adicionando um diluente compatível." },
          ],
          topicos: [
            { titulo: "Conversão de unidades de medida em farmacologia", descricao: "Passagem entre gramas, miligramas, microgramas, litros e mililitros." },
            { titulo: "Cálculo de dose a partir da prescrição", descricao: "Como usar a regra de três para chegar ao volume ou número de comprimidos a administrar." },
            { titulo: "Cálculo de gotejamento de infusão intravenosa", descricao: "Fórmulas de macrogotas e microgotas por minuto." },
            { titulo: "Diluição de medicamentos para administração", descricao: "Como preparar uma diluição segura a partir de uma apresentação concentrada." },
            { titulo: "Cálculo de doses pediátricas por peso", descricao: "Ajuste de dose considerando o peso corporal em quilogramas." },
            { titulo: "Conferência da prescrição antes do cálculo", descricao: "O que checar na prescrição antes de iniciar qualquer cálculo de dose." },
          ],
        },
        {
          titulo: "Vias de administração e técnicas de aplicação de medicamentos",
          descricao:
            "A técnica correta de administrar medicamentos pelas principais vias parenterais e enterais, incluindo seleção de local anatômico e ângulo de aplicação.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue descrever a técnica correta de administração de medicamentos pelas vias oral, intramuscular, subcutânea e intravenosa.",
            "Consegue selecionar o local anatômico apropriado para uma injeção intramuscular ou subcutânea.",
            "Consegue identificar o ângulo de inserção da agulha adequado para cada via parenteral.",
            "Consegue reconhecer sinais de complicação imediata durante a administração de um medicamento parenteral.",
          ],
          preRequisitos: ["Cálculo de doses e diluição de medicamentos"],
          errosComuns: [
            "Aplicar uma injeção intramuscular no ângulo ou local anatômico errado, aumentando o risco de lesão.",
            "Não aspirar antes de injetar por via intramuscular quando essa checagem é indicada pelo protocolo institucional.",
            "Administrar um medicamento intravenoso em bolus rápido demais quando deveria ser infundido lentamente.",
          ],
          criterioDominio:
            "A pessoa demonstra em um simulador a técnica correta de administração de medicamento em pelo menos três vias diferentes, incluindo a seleção do local anatômico e do ângulo de inserção adequados.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Via intramuscular", definicao: "Via de administração em que o medicamento é injetado diretamente no tecido muscular." },
            { termo: "Via subcutânea", definicao: "Via de administração em que o medicamento é injetado no tecido logo abaixo da pele." },
            { termo: "Região ventroglútea", definicao: "Local anatômico do quadril considerado seguro e preferencial para aplicação intramuscular em adultos." },
            { termo: "Bolus", definicao: "Administração rápida de uma dose de medicamento ou solução, geralmente por via intravenosa." },
            { termo: "Infusão contínua", definicao: "Administração de um medicamento ou solução de forma constante ao longo de um período prolongado." },
          ],
          topicos: [
            { titulo: "Administração de medicamentos por via oral", descricao: "Cuidados na conferência e na oferta de medicamentos por essa via." },
            { titulo: "Técnica de injeção intramuscular e locais anatômicos", descricao: "Região ventroglútea, deltóide e vasto lateral como opções de aplicação." },
            { titulo: "Técnica de injeção subcutânea", descricao: "Ângulo, local e cuidados específicos dessa via, como no caso da insulina." },
            { titulo: "Administração de medicamentos por via intravenosa", descricao: "Diferenças entre bolus e infusão contínua, e os riscos de cada modalidade." },
            { titulo: "Cuidados na punção venosa periférica", descricao: "Escolha do local, técnica de punção e fixação do dispositivo." },
            { titulo: "Reconhecimento de complicações imediatas na administração", descricao: "Sinais de reação local ou sistêmica durante ou logo após a administração." },
          ],
        },
        {
          titulo: "Farmacologia por classes terapêuticas e eventos adversos",
          descricao:
            "As principais classes de medicamentos usadas na prática assistencial, os cuidados de enfermagem associados a cada uma, e a identificação e notificação de eventos adversos.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue relacionar as principais classes de antibióticos, analgésicos e anti-hipertensivos aos seus mecanismos de ação gerais.",
            "Consegue identificar sinais e sintomas sugestivos de uma reação adversa a medicamento.",
            "Consegue descrever a conduta imediata de enfermagem diante da identificação de um evento adverso relacionado a medicamento.",
            "Consegue explicar a diferença entre erro de medicação e reação adversa esperada.",
          ],
          preRequisitos: ["Vias de administração e técnicas de aplicação de medicamentos"],
          errosComuns: [
            "Confundir uma reação alérgica grave com um efeito colateral esperado e comum do medicamento.",
            "Não notificar um evento adverso por julgar que o episódio foi de pouca gravidade.",
            "Administrar dois medicamentos com interação relevante sem verificar a compatibilidade previamente.",
          ],
          criterioDominio:
            "Dado um caso simulado com sinais de reação adversa a um medicamento, a pessoa identifica corretamente o problema, descreve a conduta imediata de enfermagem e completa a notificação do evento conforme o protocolo institucional.",
          tiposExercicio: ["PRATICA", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Antibioticoterapia", definicao: "Tratamento com medicamentos antibióticos direcionado ao combate de uma infecção bacteriana." },
            { termo: "Anti-hipertensivo", definicao: "Classe de medicamentos usada para reduzir e controlar a pressão arterial elevada." },
            { termo: "Reação adversa a medicamento", definicao: "Resposta nociva e não intencional a um medicamento administrado em dose habitual." },
            { termo: "Erro de medicação", definicao: "Falha evitável no processo de prescrição, dispensação ou administração de um medicamento." },
            { termo: "Anafilaxia", definicao: "Reação alérgica grave e potencialmente fatal, de instalação rápida, após exposição a um agente desencadeante." },
          ],
          topicos: [
            { titulo: "Principais classes de antibióticos e cuidados de enfermagem", descricao: "Grupos de antibióticos mais usados e o que observar durante a administração." },
            { titulo: "Analgésicos e escala de dor", descricao: "Classes de analgésicos e o uso de escalas para avaliar a intensidade da dor relatada." },
            { titulo: "Anti-hipertensivos e monitorização", descricao: "O que acompanhar ao administrar um medicamento para controle da pressão arterial." },
            { titulo: "Reconhecimento de reações adversas a medicamentos", descricao: "Sinais clínicos que diferenciam uma reação adversa de um efeito esperado." },
            { titulo: "Diferença entre erro de medicação e reação esperada", descricao: "Como distinguir uma falha evitável de uma resposta previsível ao fármaco." },
            { titulo: "Notificação e gestão de eventos adversos", descricao: "O fluxo institucional para registrar e investigar um evento adverso relacionado a medicamento." },
          ],
        },
      ],
    },
    {
      titulo: "Biossegurança, ética profissional e legislação da enfermagem",
      descricao:
        "As práticas que protegem quem cuida e quem é cuidado, o arcabouço ético e legal que rege a profissão, e a segurança do paciente como eixo central da assistência.",
      nivel: "AVANCADO",
      ordem: 3,
      modulos: [
        {
          titulo: "Biossegurança e controle de infecção relacionada à assistência",
          descricao:
            "As práticas de higienização das mãos, uso de equipamentos de proteção individual e processamento de artigos que reduzem o risco de infecção relacionada à assistência à saúde.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue realizar a técnica correta de higienização das mãos nos cinco momentos preconizados pela Organização Mundial da Saúde.",
            "Consegue selecionar o equipamento de proteção individual adequado para cada tipo de precaução: padrão, contato, gotículas e aerossóis.",
            "Consegue descrever o processo de limpeza, desinfecção e esterilização de materiais e artigos hospitalares.",
            "Consegue identificar os principais agentes causadores de infecção relacionada à assistência à saúde e suas vias de transmissão.",
          ],
          preRequisitos: ["Farmacologia por classes terapêuticas e eventos adversos"],
          errosComuns: [
            "Higienizar as mãos apenas antes do contato com a pessoa cuidada, esquecendo os momentos após o contato ou após tocar superfícies.",
            "Usar o mesmo par de luvas para procedimentos em pessoas diferentes.",
            "Confundir precaução de contato com precaução de gotículas ao definir o equipamento de proteção necessário.",
          ],
          criterioDominio:
            "A pessoa demonstra a técnica correta de higienização das mãos e seleciona corretamente o equipamento de proteção individual apropriado para três cenários distintos de precaução: contato, gotículas e aerossóis.",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Infecção relacionada à assistência à saúde", definicao: "Infecção adquirida durante o cuidado em um serviço de saúde, sem relação com o motivo original da assistência." },
            { termo: "EPI", definicao: "Equipamento de proteção individual, como luvas, máscara, óculos e avental, usado para reduzir risco de exposição." },
            { termo: "Precaução padrão", definicao: "Conjunto mínimo de medidas de biossegurança aplicado no cuidado de qualquer pessoa, independentemente do diagnóstico." },
            { termo: "Precaução de aerossóis", definicao: "Conjunto de medidas adicionais para agentes transmitidos por partículas que permanecem suspensas no ar por longos períodos." },
            { termo: "Esterilização", definicao: "Processo que elimina todas as formas de vida microbiana, incluindo esporos, de um material." },
          ],
          topicos: [
            { titulo: "Os cinco momentos de higienização das mãos", descricao: "Quando higienizar as mãos segundo a Organização Mundial da Saúde." },
            { titulo: "Precauções padrão e precauções específicas", descricao: "Diferenças entre precaução de contato, gotículas e aerossóis." },
            { titulo: "Equipamentos de proteção individual", descricao: "Critérios de escolha e sequência correta de paramentação e desparamentação." },
            { titulo: "Limpeza, desinfecção e esterilização de artigos", descricao: "Diferenças entre os três níveis de processamento de materiais." },
            { titulo: "Descarte de perfurocortantes e resíduos de saúde", descricao: "Classificação dos resíduos e cuidados no descarte seguro." },
            { titulo: "Principais infecções relacionadas à assistência à saúde", descricao: "Exemplos de infecções associadas a dispositivos invasivos e procedimentos." },
          ],
        },
        {
          titulo: "Ética profissional e legislação do exercício da enfermagem",
          descricao:
            "O Código de Ética dos Profissionais de Enfermagem, o papel do sistema COFEN/COREN, e os princípios bioéticos que orientam decisões na prática assistencial.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue identificar os princípios do Código de Ética dos Profissionais de Enfermagem aplicáveis a uma situação prática.",
            "Consegue diferenciar as competências do Conselho Federal de Enfermagem e dos Conselhos Regionais de Enfermagem.",
            "Consegue avaliar um dilema ético simples da prática de enfermagem à luz dos princípios de autonomia, beneficência e não maleficência.",
            "Consegue descrever as consequências legais do exercício de atividades privativas do enfermeiro por profissional não habilitado.",
          ],
          preRequisitos: ["Biossegurança e controle de infecção relacionada à assistência"],
          errosComuns: [
            "Achar que o Código de Ética de Enfermagem só se aplica a situações graves, ignorando deveres do cotidiano assistencial.",
            "Confundir a função fiscalizadora do Conselho Regional com a função normativa do Conselho Federal.",
            "Tomar uma decisão baseada apenas na conveniência da equipe, sem considerar a autonomia da pessoa cuidada.",
          ],
          criterioDominio:
            "Diante de um estudo de caso com dilema ético, a pessoa identifica os princípios éticos envolvidos, cita os artigos pertinentes do Código de Ética e propõe uma conduta fundamentada.",
          tiposExercicio: ["LEITURA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "COFEN", definicao: "Conselho Federal de Enfermagem, órgão normativo máximo da profissão no Brasil." },
            { termo: "COREN", definicao: "Conselho Regional de Enfermagem, responsável por fiscalizar o exercício profissional em cada estado." },
            { termo: "Código de Ética dos Profissionais de Enfermagem", definicao: "Documento normativo que estabelece deveres, direitos e proibições da prática de enfermagem." },
            { termo: "Beneficência", definicao: "Princípio ético que orienta a agir sempre em benefício da pessoa cuidada." },
            { termo: "Não maleficência", definicao: "Princípio ético que orienta a evitar causar dano à pessoa cuidada." },
          ],
          topicos: [
            { titulo: "Estrutura do sistema COFEN/COREN", descricao: "Funções normativas e fiscalizadoras dentro do sistema de conselhos de enfermagem." },
            { titulo: "Código de Ética dos Profissionais de Enfermagem", descricao: "Principais deveres, direitos e proibições estabelecidos pelo código." },
            { titulo: "Princípios bioéticos aplicados à enfermagem", descricao: "Autonomia, beneficência, não maleficência e justiça na prática assistencial." },
            { titulo: "Sigilo profissional e confidencialidade", descricao: "Limites e exceções ao dever de sigilo sobre informações da pessoa cuidada." },
            { titulo: "Responsabilidade civil, penal e ética do enfermeiro", descricao: "As três esferas em que um profissional pode responder por sua conduta." },
            { titulo: "Dilemas éticos comuns na prática assistencial", descricao: "Situações do cotidiano que exigem ponderação entre princípios éticos concorrentes." },
          ],
        },
        {
          titulo: "Segurança do paciente e gestão de risco assistencial",
          descricao:
            "As metas internacionais de segurança do paciente, a identificação correta da pessoa cuidada, e os métodos de análise e prevenção de eventos adversos.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue descrever as seis metas internacionais de segurança do paciente.",
            "Consegue identificar corretamente uma pessoa cuidada utilizando pelo menos dois identificadores antes de qualquer procedimento.",
            "Consegue analisar um evento adverso simulado utilizando a metodologia de análise de causa raiz.",
            "Consegue propor uma barreira de segurança para reduzir a recorrência de um erro assistencial identificado.",
          ],
          preRequisitos: ["Ética profissional e legislação do exercício da enfermagem"],
          errosComuns: [
            "Identificar a pessoa cuidada apenas pelo número do leito, sem confirmar nome completo e data de nascimento.",
            "Registrar um evento adverso sem investigar as causas sistêmicas envolvidas, atribuindo o erro apenas à pessoa responsável.",
            "Não comunicar um quase erro por receio de punição.",
          ],
          criterioDominio:
            "A pessoa analisa um evento adverso simulado, identifica pelo menos duas causas sistêmicas usando a metodologia de análise de causa raiz, e propõe uma barreira de segurança concreta para evitar a recorrência.",
          tiposExercicio: ["PRATICA", "LEITURA", "PROJETO"],
          glossario: [
            { termo: "Metas internacionais de segurança do paciente", definicao: "Conjunto de seis objetivos prioritários definidos para reduzir riscos evitáveis na assistência à saúde." },
            { termo: "Identificação do paciente", definicao: "Confirmação da identidade da pessoa cuidada por pelo menos dois identificadores antes de qualquer procedimento." },
            { termo: "Near miss", definicao: "Incidente que teve potencial para causar dano, mas foi interceptado antes de atingir a pessoa cuidada." },
            { termo: "Análise de causa raiz", definicao: "Metodologia estruturada usada para identificar as causas sistêmicas subjacentes a um evento adverso." },
            { termo: "Cultura de segurança", definicao: "Ambiente organizacional que incentiva a notificação de erros e quase erros sem punição individual desproporcional." },
          ],
          topicos: [
            { titulo: "As seis metas internacionais de segurança do paciente", descricao: "Panorama das metas relacionadas a identificação, comunicação, medicamentos e quedas, entre outras." },
            { titulo: "Identificação correta do paciente", descricao: "Uso de pelo menos dois identificadores antes de qualquer procedimento ou administração de medicamento." },
            { titulo: "Cirurgia segura e comunicação efetiva", descricao: "Checklists e protocolos que reduzem erro em procedimentos de maior risco." },
            { titulo: "Cultura de segurança e notificação de eventos", descricao: "Por que notificar um quase erro é tão importante quanto notificar um evento consumado." },
            { titulo: "Análise de causa raiz de eventos adversos", descricao: "Passos da metodologia para identificar falhas sistêmicas, não apenas individuais." },
            { titulo: "Barreiras de segurança e prevenção de recorrência", descricao: "Como transformar uma causa identificada em uma mudança concreta de processo." },
          ],
        },
        {
          titulo: "Saúde do trabalhador de enfermagem e ergonomia ocupacional",
          descricao:
            "Os riscos ocupacionais específicos da profissão, a conduta em acidentes com material biológico, e os princípios de ergonomia que protegem o profissional de enfermagem.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue identificar os principais riscos ocupacionais da equipe de enfermagem: biológicos, ergonômicos, químicos e psicossociais.",
            "Consegue descrever a conduta correta em caso de acidente com material perfurocortante.",
            "Consegue aplicar princípios de ergonomia na movimentação de pacientes para prevenir lesões musculoesqueléticas no profissional.",
            "Consegue avaliar o impacto da carga horária e do trabalho em turnos na saúde física e mental da equipe de enfermagem.",
          ],
          preRequisitos: ["Segurança do paciente e gestão de risco assistencial"],
          errosComuns: [
            "Não notificar um acidente com material perfurocortante por considerar o risco pequeno.",
            "Ignorar sinais de esgotamento profissional na própria rotina ou na rotina da equipe.",
            "Levantar ou movimentar uma pessoa acamada sozinho quando o protocolo institucional recomenda auxílio de mais um profissional.",
          ],
          criterioDominio:
            "Diante de um cenário simulado de acidente com material perfurocortante, a pessoa descreve corretamente a conduta imediata, a notificação exigida e as medidas de acompanhamento pós-exposição.",
          tiposExercicio: ["LEITURA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Risco ocupacional", definicao: "Possibilidade de dano à saúde do trabalhador decorrente das condições ou da natureza do seu trabalho." },
            { termo: "Acidente com perfurocortante", definicao: "Lesão causada por agulha, lâmina ou outro objeto cortante contaminado, com risco de exposição biológica." },
            { termo: "Ergonomia", definicao: "Estudo da adaptação do trabalho às características físicas e cognitivas do trabalhador, visando reduzir lesões." },
            { termo: "Síndrome de burnout", definicao: "Esgotamento físico e emocional relacionado a condições crônicas de estresse no trabalho." },
            { termo: "Profilaxia pós-exposição", definicao: "Conjunto de medidas preventivas adotadas após exposição a material biológico potencialmente infectante." },
          ],
          topicos: [
            { titulo: "Riscos ocupacionais da equipe de enfermagem", descricao: "Classificação dos riscos biológicos, ergonômicos, químicos e psicossociais na profissão." },
            { titulo: "Conduta em acidente com material perfurocortante", descricao: "Primeiros passos e fluxo de notificação após um acidente desse tipo." },
            { titulo: "Profilaxia pós-exposição a material biológico", descricao: "Quando e por que iniciar medidas profiláticas após uma exposição ocupacional." },
            { titulo: "Ergonomia e mecânica corporal na movimentação de pacientes", descricao: "Como reduzir o risco de lesão musculoesquelética ao mobilizar pessoas acamadas." },
            { titulo: "Organização do trabalho em turnos e saúde do trabalhador", descricao: "Efeitos do trabalho noturno e de plantões prolongados sobre a saúde da equipe." },
            { titulo: "Prevenção da síndrome de burnout na enfermagem", descricao: "Fatores de risco e estratégias institucionais e individuais de prevenção." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Simulação de coleta de histórico e elaboração de um plano de cuidados completo segundo a SAE para um caso clínico fictício.",
    "Estação prática de aferição dos quatro sinais vitais em colegas, com registro correto em ficha de anotação de enfermagem.",
    "Oficina de cálculo de doses e gotejamento aplicada a dez prescrições simuladas de complexidade crescente.",
    "Simulação de administração de medicamentos em manequim, cobrindo as vias oral, intramuscular, subcutânea e intravenosa.",
    "Estudo de caso ético envolvendo sigilo profissional, com análise fundamentada no Código de Ética de Enfermagem.",
    "Simulação de resposta a um evento adverso, incluindo notificação e análise de causa raiz em grupo.",
  ],
};

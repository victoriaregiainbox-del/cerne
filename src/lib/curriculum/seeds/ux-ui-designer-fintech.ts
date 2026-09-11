import type { CurriculoBlueprint } from "../schema";

// Trilha de UX/UI (pesquisa, ferramentas, especialização em produtos
// financeiros e conformidade) separada da trilha de desenvolvimento (ver
// desenvolvedor-full-stack.ts) a pedido da usuária — as duas nasceram de um
// único currículo combinado ("Desenvolvedor Full-Stack & UX/UI Designer
// Especialista em FinTechs", removido do catálogo) e foram divididas em duas
// trilhas independentes, cada uma completa por conta própria. O eixo
// "UX/UI especializado para produtos financeiros" (design systems,
// dashboards, fluxos transacionais, onboarding/KYC) é o mesmo conteúdo já
// validado da trilha combinada — só a ordem e o pré-requisito do primeiro
// módulo mudaram, para encaixar na nova sequência desta trilha independente.

export const slug = "ux-ui-designer-fintech";
export const aliases = [
  "ux ui fintech",
  "ux/ui fintech",
  "designer de produtos financeiros",
  "ux designer fintech",
  "ui designer fintech",
  "design de produtos financeiros",
  "design para bancos digitais",
  "design para fintechs",
  "pesquisa de ux financeiro",
  "ux research fintech",
  "designer de interface financeira",
  "ux ui para bancos digitais",
  "design system para fintech",
  "designer de experiência financeira",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "UX/UI Designer Especialista em FinTechs",
  descricao:
    "Trilha completa de UX/UI para quem quer se especializar em produtos financeiros: da pesquisa e estratégia (entrevistas sobre comportamento financeiro, personas por jobs-to-be-done, análise competitiva, arquitetura da informação) às ferramentas e colaboração com desenvolvimento (Figma como sistema vivo, prototipagem em múltiplas fidelidades, handoff técnico), passando pela especialização central em design systems acessíveis, dashboards analíticos, fluxos transacionais de alta conversão e onboarding com KYC, até métricas, testes de usabilidade em fluxos de alto risco e conformidade regulatória (WCAG, privacidade por design, padrões enganosos).",
  area: "UX/UI Design para Produtos Financeiros",
  eixos: [
    {
      titulo: "Fundamentos de pesquisa e estratégia de UX para produtos financeiros",
      descricao:
        "A base estratégica de qualquer especialização em UX financeiro: pesquisa qualitativa que trata dinheiro como tema sensível, personas construídas por jobs-to-be-done em vez de estereótipo de renda, análise competitiva estruturada de fintechs e bancos digitais, e arquitetura da informação validada com quem realmente vai usar o produto.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Pesquisa qualitativa e a ansiedade financeira como variável de pesquisa",
          descricao:
            "Como conduzir pesquisa qualitativa sobre comportamento financeiro reconhecendo que dinheiro é um tema emocionalmente carregado: construção de rapport, diary studies para capturar decisão no momento real, e os vieses que mais distorcem entrevista retrospectiva sobre dinheiro.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue conduzir uma entrevista de pesquisa qualitativa sobre comportamento financeiro sem induzir a resposta da pessoa entrevistada.",
            "Consegue identificar quando a ansiedade financeira de quem participa da pesquisa está distorcendo a resposta dada, e ajustar a condução da entrevista.",
            "Consegue planejar um diary study para capturar decisões financeiras no momento em que elas realmente acontecem, não semanas depois em retrospecto.",
            "Consegue redigir um roteiro de pesquisa que evita perguntas que constrangem a pessoa a revelar renda ou dívida antes de haver confiança estabelecida.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Perguntar diretamente sobre renda ou dívida logo na abertura da entrevista, antes de qualquer rapport, fazendo a pessoa fechar-se ou mentir por vergonha.",
            "Tratar toda hesitação da pessoa entrevistada como falta de interesse, quando muitas vezes é desconforto genuíno em falar sobre dinheiro.",
            "Confiar só em entrevista retrospectiva para hábito financeiro, que sofre de viés de memória maior do que em outras áreas de produto.",
          ],
          criterioDominio:
            "A pessoa conduz duas entrevistas simuladas sobre um comportamento financeiro, como uso de cartão de crédito ou poupança, identificando em cada uma pelo menos um ponto em que precisou ajustar a pergunta por sinal de desconforto, e propõe um diary study de uma semana para complementar o que a entrevista não capturou.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Diary study (estudo de diário)", definicao: "Método de pesquisa em que participantes registram um comportamento ou decisão no momento em que ele ocorre, ao longo de dias ou semanas, reduzindo o viés de memória da entrevista retrospectiva." },
            { termo: "Ansiedade financeira", definicao: "Desconforto emocional relacionado a dinheiro que pode levar uma pessoa a evitar, minimizar ou distorcer informação durante uma pesquisa." },
            { termo: "Rapport", definicao: "Relação de confiança estabelecida entre pesquisador e participante antes de abordar temas sensíveis." },
            { termo: "Viés de memória", definicao: "Distorção que ocorre quando a pessoa reconstrói de forma imprecisa um comportamento passado ao relatá-lo tempo depois." },
          ],
          topicos: [
            { titulo: "Por que dinheiro é um tema sensível na pesquisa de UX", descricao: "Diferenças entre pesquisar comportamento financeiro e comportamento de uso comum de um produto qualquer." },
            { titulo: "Construindo rapport antes de perguntas sensíveis", descricao: "Sequência de perguntas que abre com contexto neutro antes de tocar em renda ou dívida." },
            { titulo: "Sinais de desconforto durante a entrevista e como responder a eles", descricao: "Reconhecendo hesitação, resposta vaga ou mudança de assunto como sinal, não ruído." },
            { titulo: "Diary studies para capturar decisão financeira no momento real", descricao: "Estrutura de um estudo de diário e o que perguntar em cada registro." },
            { titulo: "Vieses comuns em pesquisa sobre comportamento financeiro", descricao: "Memória, desejabilidade social e otimismo retrospectivo distorcendo o relato." },
            { titulo: "Ética e consentimento em pesquisa sobre dado financeiro pessoal", descricao: "O que comunicar à pessoa participante sobre uso e descarte da informação coletada." },
          ],
        },
        {
          titulo: "Personas e jobs-to-be-done para produtos financeiros",
          descricao:
            "Como construir personas financeiras acionáveis a partir de comportamento real, usando jobs-to-be-done para identificar o objetivo verdadeiro por trás de uma decisão de dinheiro, e segmentando por hábito financeiro em vez de faixa de renda isolada.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue construir uma persona financeira a partir de dados reais de comportamento, não de estereótipo de faixa de renda.",
            "Consegue aplicar jobs-to-be-done para identificar o objetivo financeiro real por trás do uso de um produto, além da tarefa aparente.",
            "Consegue segmentar usuárias e usuários por comportamento financeiro, como quem paga fatura integral versus quem parcela, em vez de só por idade ou renda declarada.",
            "Consegue mapear as dores e objeções específicas de uma persona diante de um produto financeiro, incluindo desconfiança e medo de taxa oculta.",
          ],
          preRequisitos: ["Pesquisa qualitativa e a ansiedade financeira como variável de pesquisa"],
          errosComuns: [
            "Criar uma persona baseada só em faixa de renda e idade, ignorando comportamento real de uso e relação emocional com dinheiro.",
            "Confundir o produto que a pessoa diz usar com o trabalho (job) que ela está de fato tentando resolver ao usá-lo.",
            "Ignorar a desconfiança institucional como uma dor legítima e recorrente em personas de produtos financeiros.",
          ],
          criterioDominio:
            "A pessoa entrega uma persona financeira documentada a partir de pelo menos duas entrevistas simuladas, com o job-to-be-done central identificado, segmentação por comportamento e uma lista de objeções específicas relacionadas a confiança e transparência.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Jobs-to-be-done (financeiro)", definicao: "Framework que interpreta o uso de um produto financeiro como a contratação de uma solução para um objetivo mais profundo, como segurança ou status." },
            { termo: "Segmentação comportamental financeira", definicao: "Divisão de usuárias e usuários por padrão real de uso do dinheiro, como frequência de parcelamento ou hábito de poupança." },
            { termo: "Confiança institucional", definicao: "Grau de crença da pessoa de que a instituição financeira agirá no seu interesse, fator determinante na adoção de produtos financeiros." },
            { termo: "Objeção", definicao: "Razão específica pela qual uma pessoa hesita ou recusa usar um produto, frequentemente ligada a taxa, segurança ou compreensão do funcionamento." },
          ],
          topicos: [
            { titulo: "Persona financeira: indo além de faixa de renda e idade", descricao: "Critérios comportamentais e emocionais que tornam uma persona financeira acionável." },
            { titulo: "Jobs-to-be-done aplicado a decisões de dinheiro", descricao: "Como identificar o objetivo real por trás da escolha de um produto financeiro." },
            { titulo: "Segmentação por comportamento financeiro", descricao: "Diferenciando grupos por hábito real de uso, não por dado demográfico isolado." },
            { titulo: "Mapeando desconfiança e medo de taxa oculta como dor de persona", descricao: "Por que esse tipo de objeção aparece com mais frequência em produtos financeiros." },
            { titulo: "Documentando objeções específicas de uma persona financeira", descricao: "Estrutura de um documento de persona que orienta decisões de copy e fluxo." },
            { titulo: "Validando persona com dado quantitativo de uso", descricao: "Cruzando a persona qualitativa com métricas reais de comportamento na base." },
          ],
        },
        {
          titulo: "Análise competitiva de UX em fintechs e bancos digitais",
          descricao:
            "Como conduzir uma análise heurística e um benchmarking de fluxo completo entre concorrentes financeiros, diferenciando um padrão de mercado que vale reaproveitar de uma limitação herdada, e convertendo o achado numa recomendação concreta.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue conduzir uma análise heurística de um produto financeiro concorrente usando um conjunto de critérios definido, não uma opinião solta.",
            "Consegue comparar o fluxo de onboarding de pelo menos três produtos financeiros concorrentes, identificando decisões de design divergentes e sua provável razão de negócio.",
            "Consegue diferenciar um padrão de mercado que vale copiar de um padrão que só existe por inércia ou débito técnico do concorrente.",
            "Consegue traduzir um achado de análise competitiva em uma recomendação de design específica, não numa observação genérica.",
          ],
          preRequisitos: ["Personas e jobs-to-be-done para produtos financeiros"],
          errosComuns: [
            "Copiar uma decisão de design de um concorrente só porque ele é grande, sem investigar se aquela decisão realmente funciona bem.",
            "Fazer benchmarking olhando só a tela final, sem testar o fluxo completo como uma pessoa usuária real faria.",
            "Concluir uma análise competitiva com uma lista de observações soltas em vez de recomendações acionáveis para o próprio produto.",
          ],
          criterioDominio:
            "A pessoa realiza uma análise heurística comparando pelo menos três produtos financeiros concorrentes num mesmo fluxo, como abertura de conta ou solicitação de cartão, documentando achados por critério de usabilidade e convertendo pelo menos três achados em recomendações específicas.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Análise heurística", definicao: "Avaliação de uma interface contra um conjunto definido de princípios de usabilidade, conduzida por quem tem expertise em design." },
            { termo: "Benchmarking", definicao: "Comparação estruturada de um produto contra concorrentes diretos ou de referência, usada para identificar padrões de mercado e oportunidades." },
            { termo: "Débito técnico de design", definicao: "Decisão de interface mantida não porque é a melhor solução, mas porque mudá-la é custoso dentro da arquitetura ou histórico do produto." },
          ],
          topicos: [
            { titulo: "Critérios de heurística aplicados a produtos financeiros", descricao: "Adaptando heurísticas clássicas de usabilidade para o contexto de confiança e risco financeiro." },
            { titulo: "Como conduzir um benchmarking de fluxo completo, não só de tela", descricao: "Testando onboarding, transação e suporte de ponta a ponta em cada concorrente." },
            { titulo: "Reconhecendo padrão de mercado vs. débito técnico herdado", descricao: "Diferenciando uma boa prática real de uma limitação histórica do concorrente." },
            { titulo: "Comparando onboarding entre bancos digitais e fintechs", descricao: "O que cada abordagem revela sobre a estratégia de risco e conversão do concorrente." },
            { titulo: "Convertendo achado de análise competitiva em recomendação acionável", descricao: "Estrutura de um relatório de benchmarking que gera decisão, não só observação." },
            { titulo: "Limites éticos e legais da análise competitiva", descricao: "O que é observação de mercado legítima e o que cruza para engenharia reversa indevida." },
          ],
        },
        {
          titulo: "Arquitetura da informação para aplicativos financeiros",
          descricao:
            "Como estruturar a navegação de um aplicativo financeiro em torno da tarefa da pessoa usuária, validando a organização com card sorting e tree testing, e calibrando a profundidade de navegação de ações urgentes como bloquear um cartão.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue estruturar a navegação de um aplicativo financeiro agrupando funcionalidades por tarefa da pessoa usuária, não por estrutura interna de produto do banco.",
            "Consegue conduzir um card sorting para validar como pessoas usuárias reais categorizam funcionalidades financeiras.",
            "Consegue conduzir um tree testing para verificar se uma estrutura de navegação proposta é encontrável sem nenhum apoio visual.",
            "Consegue avaliar se a profundidade de navegação até uma ação financeira crítica, como bloquear cartão, está adequada ao nível de urgência dessa ação.",
          ],
          preRequisitos: ["Análise competitiva de UX em fintechs e bancos digitais"],
          errosComuns: [
            "Organizar o menu do aplicativo espelhando a estrutura de departamentos internos do banco, em vez da forma como a pessoa pensa sobre suas tarefas.",
            "Pular a validação com card sorting ou tree testing e assumir que a categorização proposta é intuitiva para quem usa o produto.",
            "Enterrar uma ação urgente, como bloquear cartão ou contestar transação, sob várias camadas de menu.",
          ],
          criterioDominio:
            "A pessoa reestrutura a arquitetura de informação de um aplicativo financeiro existente, conduz um card sorting simulado com pelo menos oito categorias de funcionalidade, valida a nova estrutura com um tree testing simulado, e justifica a posição de pelo menos duas ações urgentes na nova hierarquia.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Arquitetura da informação", definicao: "Organização e estruturação do conteúdo e das funcionalidades de um produto de forma que a pessoa usuária consiga encontrar o que precisa." },
            { termo: "Card sorting", definicao: "Método de pesquisa em que participantes agrupam itens de conteúdo em categorias que fazem sentido para eles, usado para informar a navegação." },
            { termo: "Tree testing", definicao: "Método de validação em que participantes tentam encontrar um item dentro de uma estrutura de navegação apresentada só em texto, sem apoio visual." },
            { termo: "Profundidade de navegação", definicao: "Número de camadas de menu que uma pessoa precisa atravessar até completar uma ação." },
          ],
          topicos: [
            { titulo: "Organizando navegação por tarefa da pessoa usuária, não por estrutura interna do banco", descricao: "Critérios para agrupar funcionalidades da forma como a pessoa pensa sobre seu próprio dinheiro." },
            { titulo: "Card sorting aberto e fechado aplicado a funcionalidades financeiras", descricao: "Quando usar cada variante e como interpretar os agrupamentos resultantes." },
            { titulo: "Tree testing para validar encontrabilidade sem apoio visual", descricao: "Isolando a estrutura de navegação da estética para testar só a lógica de organização." },
            { titulo: "Profundidade de navegação e ações financeiras urgentes", descricao: "Calibrando quantos cliques uma ação crítica deveria exigir, proporcional à sua urgência." },
            { titulo: "Rotulagem de categorias financeiras", descricao: "Escolhendo nomes de menu que a pessoa usuária reconhece, evitando jargão interno do banco." },
            { titulo: "Arquitetura da informação e busca interna do aplicativo", descricao: "Como uma busca bem indexada compensa uma hierarquia que nunca serve a todos os casos de uso." },
          ],
        },
      ],
    },
    {
      titulo: "Ferramentas, prototipagem e colaboração com desenvolvimento",
      descricao:
        "As ferramentas e a colaboração que transformam uma decisão de design em produto de verdade: Figma como design system vivo, prototipagem em múltiplos níveis de fidelidade, handoff técnico que elimina adivinhação, e vocabulário suficiente para participar de decisões de arquitetura de tela ao lado de quem desenvolve, sem precisar programar.",
      nivel: "INTERMEDIARIO",
      ordem: 1,
      modulos: [
        {
          titulo: "Figma e design systems como sistema vivo",
          descricao:
            "Como estruturar componentes no Figma com variants e auto layout para representar todos os estados de um componente financeiro, e como manter estilos e variáveis alinhados aos tokens de design usados pelo time de desenvolvimento.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue estruturar componentes no Figma usando variants e propriedades para representar todos os estados de um componente financeiro sem duplicar arquivos.",
            "Consegue configurar auto layout para que um componente financeiro, como um card de transação, se adapte a conteúdo de tamanho variável sem quebrar visualmente.",
            "Consegue organizar estilos e variáveis do Figma de forma que espelhem os tokens de design usados pelo time de desenvolvimento, evitando duas fontes de verdade.",
            "Consegue avaliar quando um componente do Figma está pronto para ser promovido a componente compartilhado da biblioteca do time.",
          ],
          preRequisitos: ["Arquitetura da informação para aplicativos financeiros"],
          errosComuns: [
            "Duplicar um componente para cada estado, como padrão, erro e carregando, em vez de usar variants, tornando a manutenção da biblioteca inviável.",
            "Nomear estilos e variáveis do Figma de forma diferente dos tokens usados no código, obrigando a pessoa desenvolvedora a adivinhar a correspondência.",
            "Usar tamanhos fixos em vez de auto layout, quebrando o componente quando o conteúdo real, como um nome longo de beneficiário PIX, é maior que o texto de exemplo.",
          ],
          criterioDominio:
            "A pessoa constrói no Figma um componente financeiro, como um card de transação ou um botão de ação, com pelo menos quatro variants cobrindo estados distintos, auto layout configurado para conteúdo variável, e nomenclatura de estilos alinhada a uma tabela de tokens de design compartilhada com o time de desenvolvimento.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Variant (Figma)", definicao: "Variação de um mesmo componente que representa um estado ou configuração diferente, selecionável sem duplicar o arquivo." },
            { termo: "Auto layout", definicao: "Recurso do Figma que redimensiona e reposiciona elementos automaticamente conforme o conteúdo interno muda de tamanho." },
            { termo: "Biblioteca de componentes compartilhada", definicao: "Conjunto de componentes publicados no Figma que podem ser reaproveitados em múltiplos arquivos e por múltiplas pessoas do time." },
            { termo: "Token de design", definicao: "Valor nomeado e reutilizável, como cor, espaçamento ou tipografia, que precisa existir de forma equivalente no Figma e no código para não divergir." },
          ],
          topicos: [
            { titulo: "Variants e propriedades de componente no Figma", descricao: "Representando todos os estados de um componente sem duplicar arquivos." },
            { titulo: "Auto layout para conteúdo financeiro de tamanho variável", descricao: "Evitando quebra visual quando um valor monetário ou nome é maior que o esperado." },
            { titulo: "Estilos, variáveis e sua correspondência com tokens de código", descricao: "Mantendo uma única fonte de verdade entre design e desenvolvimento." },
            { titulo: "Publicando e mantendo uma biblioteca de componentes compartilhada", descricao: "Critérios para promover um componente de um arquivo isolado para a biblioteca do time." },
            { titulo: "Organização de arquivos e páginas para um design system financeiro", descricao: "Estrutura que escala conforme mais pessoas contribuem para o mesmo sistema." },
            { titulo: "Versionamento e comunicação de mudança em um componente compartilhado", descricao: "Como avisar o time quando uma alteração de componente afeta telas já publicadas." },
          ],
        },
        {
          titulo: "Níveis de fidelidade de protótipo e validação rápida",
          descricao:
            "Como escolher entre baixa, média e alta fidelidade de protótipo conforme a pergunta de validação, construir protótipos navegáveis de fluxos transacionais completos com estados de erro, e evitar interpretar mal um teste distorcido pela fidelidade escolhida.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue escolher o nível de fidelidade de protótipo, baixa, média ou alta, adequado à pergunta que precisa ser respondida numa validação.",
            "Consegue justificar quando um fluxo financeiro sensível, como transferência ou investimento, exige protótipo de alta fidelidade antes de testar com pessoa usuária real.",
            "Consegue construir um protótipo interativo navegável que simula um fluxo transacional completo, incluindo estados de erro.",
            "Consegue interpretar o resultado de uma validação rápida sabendo que a fidelidade do protótipo pode ter influenciado a reação da pessoa participante.",
          ],
          preRequisitos: ["Figma e design systems como sistema vivo"],
          errosComuns: [
            "Testar uma decisão de fluxo estrutural com um protótipo de altíssima fidelidade, gastando tempo em detalhe visual antes de validar a estrutura em si.",
            "Usar wireframe de baixa fidelidade para testar confiança visual num fluxo de investimento, quando a estética é justamente o que está sendo avaliado.",
            "Não simular nenhum estado de erro no protótipo, deixando a pessoa participante sem entender o que aconteceria numa falha real.",
          ],
          criterioDominio:
            "A pessoa constrói dois protótipos do mesmo fluxo financeiro em fidelidades diferentes, justificando por escrito qual usaria para testar uma dúvida estrutural de fluxo e qual usaria para testar confiança visual, e o protótipo de alta fidelidade inclui pelo menos um estado de erro navegável.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Fidelidade de protótipo", definicao: "Grau de proximidade visual e funcional de um protótipo em relação ao produto final, de um esboço simples a uma réplica quase completa." },
            { termo: "Protótipo navegável", definicao: "Protótipo interativo em que é possível clicar entre telas para simular o uso real do fluxo, sem código funcional por trás." },
            { termo: "Validação rápida", definicao: "Teste informal e de curta duração com poucas pessoas, usado para responder uma dúvida específica de design antes de investir mais tempo." },
            { termo: "Confiança visual", definicao: "Percepção de solidez e segurança que o acabamento visual de uma interface transmite, especialmente relevante em produtos que lidam com dinheiro." },
          ],
          topicos: [
            { titulo: "Baixa, média e alta fidelidade: quando usar cada uma", descricao: "Critérios para escolher fidelidade com base na pergunta de validação, não em preferência pessoal." },
            { titulo: "Protótipos navegáveis de fluxos transacionais completos", descricao: "Simulando um fluxo de ponta a ponta, incluindo confirmação e retorno." },
            { titulo: "Simulando estados de erro dentro do protótipo", descricao: "Por que um fluxo financeiro sem caminho de erro simulado deixa uma lacuna crítica de validação." },
            { titulo: "Fidelidade visual e percepção de confiança em produtos financeiros", descricao: "Por que a estética não é só polimento final quando o assunto é dinheiro." },
            { titulo: "Riscos de interpretar mal o resultado de um teste com fidelidade inadequada", descricao: "Como a fidelidade do protótipo pode distorcer a reação da pessoa participante." },
            { titulo: "Ferramentas de prototipagem e limites de interatividade sem código", descricao: "O que dá e o que não dá para simular sem uma implementação real." },
          ],
        },
        {
          titulo: "Handoff, especificações e documentação para desenvolvimento",
          descricao:
            "Como produzir uma especificação de handoff completa, anotando todos os estados que um componente precisa cobrir e descrevendo comportamento de interação de forma verificável, para que a pessoa desenvolvedora nunca precise adivinhar.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue produzir uma especificação de handoff que documenta espaçamento, cor, tipografia e comportamento de um componente sem depender de explicação verbal.",
            "Consegue anotar num protótipo os estados que a pessoa desenvolvedora precisa implementar além do estado padrão, como erro, vazio, carregando e desabilitado.",
            "Consegue redigir uma descrição de comportamento de interação de forma que a pessoa desenvolvedora não precise adivinhar o valor exato esperado.",
            "Consegue revisar uma implementação já construída comparando-a com a especificação original e apontar divergências de forma objetiva.",
          ],
          preRequisitos: ["Níveis de fidelidade de protótipo e validação rápida"],
          errosComuns: [
            "Entregar só a tela final sem anotar os estados alternativos, deixando a pessoa desenvolvedora decidir sozinha o que fazer no erro ou no carregamento.",
            "Descrever um comportamento de interação de forma vaga, como \"deve parecer suave\", em vez de especificar valor exato de duração e curva de animação.",
            "Revisar a implementação só visualmente, sem checar se os estados alternativos, como erro e vazio, foram de fato implementados como especificado.",
          ],
          criterioDominio:
            "A pessoa produz uma especificação de handoff completa para um componente financeiro interativo, cobrindo os quatro estados principais, valores exatos de espaçamento e cor extraídos da biblioteca compartilhada, e a descrição textual de pelo menos duas interações que dependem de uma condição específica.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Handoff", definicao: "Momento e processo de transferência de uma especificação de design para a equipe de desenvolvimento implementar." },
            { termo: "Especificação (spec)", definicao: "Documento ou anotação que detalha medidas, cores, tipografia e comportamento exatos de um elemento de interface." },
            { termo: "Modo de inspeção (dev mode)", definicao: "Funcionalidade de ferramentas de design que permite à pessoa desenvolvedora consultar diretamente valores exatos de um elemento." },
          ],
          topicos: [
            { titulo: "O que uma especificação de handoff precisa cobrir além da tela final", descricao: "Estados, medidas exatas e comportamento de interação como parte obrigatória da entrega." },
            { titulo: "Anotando estados alternativos que a tela final não mostra", descricao: "Erro, vazio, carregando e desabilitado como parte da especificação, não um extra." },
            { titulo: "Descrevendo comportamento de interação de forma verificável", descricao: "Substituindo termos vagos por valores exatos que a pessoa desenvolvedora pode implementar sem adivinhar." },
            { titulo: "Usando o modo de inspeção da ferramenta de design a favor da autonomia da equipe", descricao: "Reduzindo perguntas repetidas sobre medida e cor." },
            { titulo: "Revisando uma implementação contra a especificação original", descricao: "Um roteiro objetivo de comparação, não uma opinião estética solta." },
            { titulo: "Comunicação assíncrona de handoff em times distribuídos", descricao: "Documentando decisões de forma que sobrevivam sem uma reunião de explicação ao vivo." },
          ],
        },
        {
          titulo: "Colaborando com times de engenharia em interfaces financeiras",
          descricao:
            "O vocabulário e o julgamento necessários para uma pessoa de design participar de decisões de arquitetura de tela ao lado de quem desenvolve: onde um dado sensível deveria ser buscado, quais estados assíncronos especificar antes da implementação, e como distinguir restrição técnica real de preferência negociável.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar, em termos gerais, a diferença entre um componente renderizado no servidor e um componente interativo no navegador, o suficiente para participar de uma decisão de onde um dado sensível deve ser buscado.",
            "Consegue identificar quando um fluxo de design proposto exige uma chamada de rede adicional, e discutir com a equipe de engenharia o impacto disso na experiência percebida.",
            "Consegue comunicar à equipe de engenharia todos os estados assíncronos que uma tela precisa, como carregando, erro, sucesso e vazio, antes da implementação começar.",
            "Consegue avaliar, numa revisão técnica, se uma limitação apontada pela engenharia é uma restrição real de arquitetura ou uma preferência de implementação negociável.",
          ],
          preRequisitos: ["Handoff, especificações e documentação para desenvolvimento"],
          errosComuns: [
            "Desenhar uma tela assumindo que todo dado aparece instantaneamente, sem considerar que uma consulta de saldo depende de uma chamada de rede real.",
            "Aceitar toda limitação técnica apontada pela engenharia sem perguntar se é uma restrição real ou uma questão de prazo e prioridade.",
            "Deixar de especificar o estado de carregamento e erro no momento do design, empurrando essa decisão para a pessoa desenvolvedora resolver sozinha.",
          ],
          criterioDominio:
            "A pessoa participa de uma revisão técnica simulada de um fluxo financeiro que busca dados de saldo e histórico, identifica corretamente quais partes da tela dependem de dado do servidor e quais são interação local, especifica os quatro estados assíncronos necessários, e distingue por escrito uma restrição técnica real de uma preferência negociável levantada no cenário.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Componente renderizado no servidor", definicao: "Parte da interface montada no servidor antes de chegar ao navegador, geralmente usada para buscar dado sensível sem expor lógica ao cliente." },
            { termo: "Componente interativo no navegador", definicao: "Parte da interface que roda no navegador da pessoa usuária e responde a cliques, digitação e outras interações em tempo real." },
            { termo: "Estado assíncrono", definicao: "Uma das condições, como carregando, sucesso, erro ou vazio, que uma tela pode assumir enquanto espera ou processa uma resposta de rede." },
            { termo: "Restrição técnica real", definicao: "Limitação genuína imposta pela arquitetura ou infraestrutura do sistema, diferente de uma preferência de implementação que poderia ser negociada." },
          ],
          topicos: [
            { titulo: "Onde um dado financeiro é buscado e por que isso importa para o design", descricao: "Diferença prática entre dado vindo do servidor e interação puramente local, sem entrar em detalhe de implementação." },
            { titulo: "Estados assíncronos como parte do escopo de design, não da implementação", descricao: "Especificando carregando, erro, sucesso e vazio antes de a engenharia começar a construir." },
            { titulo: "Participando de revisões técnicas sem precisar programar", descricao: "O vocabulário mínimo necessário para contribuir numa discussão de arquitetura de tela." },
            { titulo: "Diferenciando restrição técnica real de preferência negociável", descricao: "Perguntas que ajudam a separar as duas coisas numa conversa com a engenharia." },
            { titulo: "O custo de uma mudança de design depois que a implementação já começou", descricao: "Por que decisões estruturais pedem alinhamento mais cedo com quem vai construir." },
            { titulo: "Vocabulário compartilhado entre design e engenharia em produtos financeiros", descricao: "Termos que aparecem com frequência em reuniões de planejamento técnico e o que cada um significa na prática." },
          ],
        },
      ],
    },
    {
      titulo: "UX/UI especializado para produtos financeiros",
      descricao:
        "A especialidade de design que separa um produto financeiro genérico de um confiável: design systems acessíveis, dashboards que comunicam dados financeiros com clareza, fluxos transacionais de alta conversão e onboarding com KYC que não afugenta quem usa o produto.",
      nivel: "AVANCADO",
      ordem: 2,
      modulos: [
        {
          titulo: "Design systems acessíveis para fintechs",
          descricao:
            "Tokens de design com contraste garantido, documentação de todos os estados de um componente, e uma paleta semântica que comunica risco e sucesso sem depender só da cor.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue estruturar tokens de design de cor, espaçamento e tipografia que garantem contraste mínimo AA em todos os componentes financeiros.",
            "Consegue documentar um componente de design system incluindo estados de erro, foco, desabilitado e carregamento.",
            "Consegue avaliar se um componente de terceiros atende aos requisitos de acessibilidade antes de adotá-lo num produto financeiro.",
            "Consegue justificar a escolha de uma paleta de cores que comunique risco, sucesso e alerta sem depender exclusivamente da cor.",
          ],
          preRequisitos: ["Colaborando com times de engenharia em interfaces financeiras"],
          errosComuns: [
            "Criar tokens de cor visualmente bonitos mas que falham no contraste mínimo exigido pela WCAG quando testados de verdade.",
            "Documentar só o estado padrão de um componente, deixando estado de erro e carregamento a critério de cada pessoa desenvolvedora.",
            "Adotar uma biblioteca de UI popular sem auditar sua acessibilidade, herdando problemas para todo o produto.",
          ],
          criterioDominio:
            "A pessoa entrega um design system em miniatura, com tokens e cinco componentes, com todos os estados documentados, contraste validado com ferramenta apropriada, e uma justificativa escrita da paleta semântica escolhida para valores positivos, negativos e neutros.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Design token", definicao: "Valor nomeado e reutilizável, como cor, espaçamento ou tipografia, que centraliza decisões visuais e facilita manter consistência e acessibilidade." },
            { termo: "Estado de componente", definicao: "Variação visual e funcional de um componente, como padrão, foco, erro, desabilitado ou carregando, que precisa ser projetada explicitamente." },
            { termo: "Paleta semântica", definicao: "Conjunto de cores associadas a significados, como sucesso, erro, alerta e neutro, em vez de nomes literais de cor." },
          ],
          topicos: [
            { titulo: "Tokens de design e contraste mínimo AA", descricao: "Estruturando cor, espaçamento e tipografia de forma centralizada e testável." },
            { titulo: "Documentando estados de componente", descricao: "Erro, foco, desabilitado e carregando como parte obrigatória da especificação, não um extra." },
            { titulo: "Paleta semântica para valores positivos, negativos e neutros", descricao: "Escolhendo cores que comuniquem significado de forma consistente em todo o produto." },
            { titulo: "Auditoria de acessibilidade de bibliotecas de componentes de terceiros", descricao: "Verificando antes de adotar, não depois de já estar em produção." },
            { titulo: "Tipografia e legibilidade de números em telas financeiras", descricao: "Escolhas de fonte e espaçamento que reduzem erro de leitura de valores monetários." },
            { titulo: "Governança de design system entre times de produto", descricao: "Como manter consistência quando várias equipes usam o mesmo sistema de design." },
          ],
        },
        {
          titulo: "Dashboards analíticos e visualização de dados financeiros",
          descricao:
            "Como escolher o tipo certo de gráfico para cada pergunta financeira, evitar escalas enganosas, e garantir que um dashboard complexo tenha uma alternativa acessível.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue escolher o tipo de gráfico correto, como linha, barra ou área, para representar tendência, comparação ou composição de dados financeiros.",
            "Consegue avaliar quando um gráfico está distorcendo visualmente a escala ou o zero do eixo.",
            "Consegue projetar uma alternativa acessível, como tabela ou resumo textual, para um gráfico complexo num dashboard de investimentos.",
            "Consegue aplicar o princípio de reduzir elementos visuais não informativos num dashboard sobrecarregado.",
          ],
          preRequisitos: ["Design systems acessíveis para fintechs"],
          errosComuns: [
            "Usar gráfico de pizza para comparar muitas categorias, quando uma barra ordenada comunicaria a diferença com mais clareza.",
            "Cortar o eixo vertical sem indicação clara, exagerando visualmente uma variação pequena de rentabilidade.",
            "Construir um dashboard sem nenhuma alternativa textual, tornando dados críticos inacessíveis para quem usa leitor de tela.",
          ],
          criterioDominio:
            "A pessoa redesenha um dashboard de investimentos existente e sobrecarregado, justificando a troca de pelo menos dois tipos de gráfico, corrigindo uma escala enganosa, e entregando uma versão com alternativa textual ou tabular acessível para os dados principais.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Data-ink ratio", definicao: "Proporção de tinta ou pixels de um gráfico que realmente carrega informação, em oposição à decoração sem função comunicativa." },
            { termo: "Eixo truncado", definicao: "Gráfico cujo eixo não começa em zero, o que pode exagerar visualmente diferenças pequenas entre valores." },
            { termo: "Visualização acessível", definicao: "Representação de dado visual acompanhada de uma alternativa textual ou tabular equivalente para quem usa leitor de tela." },
          ],
          topicos: [
            { titulo: "Escolhendo o tipo certo de gráfico para cada pergunta financeira", descricao: "Tendência, comparação e composição pedem tipos de gráfico diferentes." },
            { titulo: "Escalas enganosas: eixo truncado e proporção distorcida", descricao: "Como identificar e corrigir um gráfico que exagera visualmente uma variação." },
            { titulo: "Reduzindo ruído visual em dashboards", descricao: "Removendo elementos decorativos que não ajudam a leitura do dado." },
            { titulo: "Alternativas textuais e tabulares para gráficos complexos", descricao: "Garantindo que o mesmo dado seja acessível por mais de um canal sensorial." },
            { titulo: "Atualização em tempo real de dashboards sem quebrar a leitura", descricao: "Evitando que atualizações constantes prejudiquem a compreensão do dado." },
            { titulo: "Hierarquia visual num dashboard financeiro", descricao: "O que deve chamar atenção primeiro e o que pode ficar em segundo plano." },
          ],
        },
        {
          titulo: "Fluxos transacionais de alta conversão e redução de atrito",
          descricao:
            "Como identificar pontos de abandono num funil transacional, reduzir campos sem perder dados obrigatórios, e decidir quando uma confirmação extra protege e quando só atrapalha.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue identificar pontos de abandono num funil de checkout usando dados de queda por etapa.",
            "Consegue reduzir o número de campos de um formulário transacional sem perder informação obrigatória por regulação.",
            "Consegue projetar validação embutida que previne erro antes do envio, em vez de só reportar depois.",
            "Consegue avaliar o equilíbrio entre confirmar uma ação, aumentando a segurança percebida, e adicionar atrito desnecessário que reduz conversão.",
          ],
          preRequisitos: ["Dashboards analíticos e visualização de dados financeiros"],
          errosComuns: [
            "Adicionar uma etapa de confirmação extra para toda ação, mesmo as de baixo risco, aumentando abandono sem ganho real de segurança.",
            "Pedir todos os dados possíveis logo na primeira tela em vez de solicitar progressivamente conforme necessário.",
            "Validar o formulário só no envio final, obrigando a pessoa a descobrir todos os erros de uma vez ao final do processo.",
          ],
          criterioDominio:
            "A pessoa analisa um funil de checkout com dados de abandono por etapa, propõe e justifica pelo menos três mudanças de fluxo, como redução de campos, validação embutida e remoção de confirmação desnecessária, estimando o impacto esperado na conversão.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Funil de conversão", definicao: "Sequência de etapas que a pessoa percorre até completar uma ação, como cadastro ou checkout, medida por taxa de queda em cada etapa." },
            { termo: "Atrito", definicao: "Qualquer elemento de um fluxo que exige esforço extra da pessoa usuária, podendo ser necessário por segurança ou desnecessário por burocracia." },
            { termo: "Validação embutida", definicao: "Verificação de um campo de formulário no momento em que é preenchido, antes do envio completo do formulário." },
            { termo: "Divulgação progressiva", definicao: "Mostrar informação ou campos adicionais só quando relevantes, em vez de expor tudo de uma vez." },
          ],
          topicos: [
            { titulo: "Analisando abandono por etapa num funil de checkout", descricao: "Usando dados reais de queda para priorizar onde investir esforço de redesenho." },
            { titulo: "Reduzindo campos de formulário sem perder dados obrigatórios", descricao: "Separando o que é exigido por regulação do que é apenas conveniente para o negócio." },
            { titulo: "Validação embutida vs. validação só no envio", descricao: "Antecipando o erro para o momento em que ele acontece, não para o final do processo." },
            { titulo: "Divulgação progressiva de campos e etapas", descricao: "Pedindo informação apenas quando ela se torna relevante para a próxima decisão." },
            { titulo: "Quando uma confirmação extra protege e quando só atrapalha", descricao: "Calibrando fricção de segurança proporcional ao risco real da ação." },
            { titulo: "Testes A/B em fluxos transacionais", descricao: "O que é seguro testar num fluxo que envolve dinheiro real e o que exige mais cautela." },
          ],
        },
        {
          titulo: "Onboarding, KYC e segurança percebida no design",
          descricao:
            "Como projetar um fluxo de verificação de identidade que cumpre exigência regulatória sem maximizar abandono, e como comunicar segurança bancária na interface sem gerar ansiedade excessiva.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue projetar um fluxo de KYC, com captura de documento e prova de vida, que equilibre exigência regulatória com abandono da pessoa usuária.",
            "Consegue explicar por que uma verificação de identidade malfeita gera tanto risco de fraude quanto perda de clientes legítimos.",
            "Consegue aplicar padrões visuais que comunicam segurança bancária, como mascaramento de dados e confirmação de sessão, sem gerar ansiedade excessiva.",
            "Consegue avaliar um fluxo de onboarding existente identificando etapas que poderiam ser adiadas para depois do cadastro inicial.",
          ],
          preRequisitos: ["Fluxos transacionais de alta conversão e redução de atrito"],
          errosComuns: [
            "Exigir todos os documentos e verificações no primeiro contato, antes da pessoa entender o valor do produto, maximizando o abandono.",
            "Mostrar o número completo de um documento sensível na tela em vez de mascarar parcialmente, exibindo só os últimos dígitos.",
            "Tratar a prova de vida como uma etapa técnica qualquer, sem considerar iluminação, acessibilidade e instrução clara para quem nunca fez isso antes.",
          ],
          criterioDominio:
            "A pessoa redesenha um fluxo de KYC de três ou mais etapas, cobrindo dados, documento e prova de vida, que adia o que for adiável, mascara dados sensíveis na interface, e inclui instrução clara e feedback de erro específico para cada etapa de captura.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "KYC (Know Your Customer)", definicao: "Processo regulatório de verificação de identidade que uma instituição financeira deve aplicar antes de oferecer determinados serviços." },
            { termo: "Prova de vida", definicao: "Verificação de que a pessoa capturada numa selfie ou vídeo está fisicamente presente e não é uma foto ou vídeo reutilizado." },
            { termo: "Pessoa politicamente exposta", definicao: "Categoria regulatória de pessoa que ocupa ou ocupou cargo público relevante, sujeita a verificação adicional de conformidade." },
            { termo: "Mascaramento de dados sensíveis", definicao: "Exibição parcial de um dado, como apenas os últimos dígitos, em vez do valor completo, reduzindo exposição sem impedir a identificação pela pessoa titular." },
          ],
          topicos: [
            { titulo: "Etapas típicas de um fluxo de KYC", descricao: "O que cada etapa, de dados cadastrais a prova de vida, exige da pessoa usuária." },
            { titulo: "Prova de vida: instrução, acessibilidade e taxa de erro", descricao: "Reduzindo falhas de captura causadas por instrução pouco clara, não por tentativa de fraude." },
            { titulo: "Adiando verificações não essenciais para depois do primeiro valor entregue", descricao: "Sequenciando o onboarding para não exigir tudo antes de mostrar o benefício do produto." },
            { titulo: "Mascaramento de dados sensíveis na interface", descricao: "Exibindo o suficiente para reconhecimento sem expor o dado completo." },
            { titulo: "Comunicando segurança sem gerar ansiedade", descricao: "Timeout de sessão e confirmações que tranquilizam em vez de assustar." },
            { titulo: "Verificação contra listas de restrição e o que isso muda no fluxo", descricao: "Como uma checagem de conformidade em segundo plano afeta os estados que a interface precisa prever." },
          ],
        },
      ],
    },
    {
      titulo: "Métricas, testes e conformidade regulatória no design financeiro",
      descricao:
        "O que separa um design responsável de um design só bonito: testes de usabilidade desenhados para o risco real de um fluxo financeiro, limites éticos de experimentação quando dinheiro real está em jogo, auditoria de conformidade WCAG feita de verdade, e a leitura crítica de privacidade e padrões enganosos que decidem se um produto financeiro merece confiança.",
      nivel: "ESPECIALIZACAO",
      ordem: 3,
      modulos: [
        {
          titulo: "Testes de usabilidade em fluxos financeiros de alto risco",
          descricao:
            "Como planejar tarefas realistas e critérios de sucesso objetivos para testar um fluxo financeiro de alto risco, decidir entre dado simulado e ambiente controlado, e classificar a severidade de cada problema encontrado.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue planejar um roteiro de teste de usabilidade com tarefas realistas para um fluxo financeiro de alto risco, como transferência de valor alto ou resgate de investimento.",
            "Consegue definir critérios objetivos de sucesso de tarefa, como taxa de conclusão, tempo e número de erros, antes de rodar o teste.",
            "Consegue decidir quando um teste de usabilidade deve rodar com dados simulados e quando exige ambiente controlado para ser válido.",
            "Consegue classificar a severidade de um problema de usabilidade encontrado, distinguindo um obstáculo que impede a tarefa de um incômodo menor.",
          ],
          preRequisitos: ["Onboarding, KYC e segurança percebida no design"],
          errosComuns: [
            "Definir critério de sucesso depois de já ter visto como as pessoas participantes se saíram, ajustando a régua para justificar um resultado desejado.",
            "Rodar teste de usabilidade de um fluxo de alto risco com uma tarefa artificial demais, que não reflete a tensão real de mover uma quantia significativa.",
            "Tratar todo problema encontrado com a mesma severidade, misturando um obstáculo que trava a tarefa com um detalhe estético menor.",
          ],
          criterioDominio:
            "A pessoa planeja e simula um teste de usabilidade de um fluxo financeiro de alto risco com pelo menos três tarefas realistas, critérios de sucesso definidos antes da execução, e classifica cada problema encontrado por severidade, justificando a prioridade de correção resultante.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Fluxo de alto risco", definicao: "Fluxo cuja falha ou erro de uso tem consequência financeira ou de segurança significativa para a pessoa, como transferência de valor alto." },
            { termo: "Taxa de conclusão de tarefa", definicao: "Proporção de pessoas participantes que conseguem completar a tarefa proposta sem ajuda externa." },
            { termo: "Severidade de problema de usabilidade", definicao: "Classificação do impacto de um problema encontrado, do que impede a tarefa ao que é só um incômodo menor." },
            { termo: "Ambiente controlado", definicao: "Configuração de teste que usa dados reais ou próximos do real, mas isolada de forma que nenhuma ação tenha consequência financeira de verdade." },
          ],
          topicos: [
            { titulo: "Definindo tarefas realistas para fluxos financeiros de alto risco", descricao: "Como simular a tensão real de mover uma quantia significativa sem gerar risco de verdade." },
            { titulo: "Critérios de sucesso definidos antes da execução do teste", descricao: "Evitando ajustar a régua de avaliação depois de ver o resultado." },
            { titulo: "Dados simulados vs. ambiente controlado com dado real", descricao: "Quando cada abordagem é necessária para um resultado válido." },
            { titulo: "Classificação de severidade de problemas de usabilidade", descricao: "Diferenciando o que trava a tarefa do que é só um incômodo estético." },
            { titulo: "Recrutamento de participantes para teste de produto financeiro", descricao: "Cuidados adicionais de sigilo e conforto ao lidar com dado financeiro sensível durante o teste." },
            { titulo: "Reportando resultado de teste de usabilidade para priorização de correção", descricao: "Conectando severidade e frequência do problema a uma recomendação de prazo." },
          ],
        },
        {
          titulo: "Ética e limites de experimentação com dinheiro real",
          descricao:
            "Como avaliar se um teste A/B é eticamente aceitável quando dinheiro real está em jogo, definir métricas de guarda que interrompem um experimento problemático, e reconhecer um padrão enganoso disfarçado de otimização de conversão.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue avaliar se um teste A/B proposto para um fluxo financeiro é eticamente aceitável, considerando o risco real que cada variante impõe à pessoa usuária.",
            "Consegue definir uma métrica de guarda que interrompe um experimento automaticamente se um efeito colateral negativo for detectado.",
            "Consegue identificar quando uma variante de teste se aproxima de um padrão enganoso e recomendar sua remoção antes do experimento rodar.",
            "Consegue explicar por que uma amostra desbalanceada entre variantes invalida a conclusão de um experimento financeiro.",
          ],
          preRequisitos: ["Testes de usabilidade em fluxos financeiros de alto risco"],
          errosComuns: [
            "Rodar um teste A/B que verifica se reduzir a clareza de uma taxa aumenta conversão, sem reconhecer que isso é um padrão enganoso disfarçado.",
            "Não definir nenhuma métrica de guarda, deixando um experimento rodar até o fim mesmo causando prejuízo real e mensurável a um grupo de pessoas.",
            "Ignorar uma proporção de participantes muito diferente do esperado entre variantes e confiar no resultado do teste mesmo assim.",
          ],
          criterioDominio:
            "A pessoa avalia três propostas de teste A/B para um produto financeiro, aprovando, rejeitando ou pedindo ajuste em cada uma com base em risco à pessoa usuária, potencial de padrão enganoso e presença de métrica de guarda definida, justificando cada decisão por escrito.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Métrica de guarda (guardrail metric)", definicao: "Indicador monitorado durante um experimento para detectar e interromper automaticamente um efeito colateral negativo inesperado." },
            { termo: "Padrão enganoso (dark pattern)", definicao: "Elemento de interface projetado deliberadamente para induzir a pessoa usuária a uma ação que não é do seu melhor interesse." },
            { termo: "Amostra desbalanceada entre variantes", definicao: "Diferença significativa e não esperada na proporção de participantes entre as variantes de um experimento, sinal de que algo está incorreto." },
            { termo: "Consentimento informado em experimentação", definicao: "Princípio de que a pessoa afetada por um teste deveria ter, na medida do possível, transparência sobre práticas experimentais que afetam sua experiência com dinheiro." },
          ],
          topicos: [
            { titulo: "Quando um teste A/B em produto financeiro é eticamente aceitável", descricao: "Critérios de risco real à pessoa usuária como filtro antes de aprovar um experimento." },
            { titulo: "Métricas de guarda e interrupção automática de experimento", descricao: "Definindo de antemão o que justificaria parar um teste antes do prazo planejado." },
            { titulo: "Reconhecendo padrão enganoso disfarçado de otimização de conversão", descricao: "Sinais de que uma variante de teste está manipulando em vez de melhorar genuinamente." },
            { titulo: "Amostra desbalanceada e outras invalidações silenciosas de experimento", descricao: "Erros que passam despercebidos se ninguém checar a proporção de participantes." },
            { titulo: "Transparência e consentimento em experimentação com produtos financeiros", descricao: "Até onde é razoável testar sem que a pessoa usuária saiba que está numa variante." },
            { titulo: "O papel do design ao dizer não a um experimento proposto pelo negócio", descricao: "Como argumentar com dado e princípio, não só com objeção pessoal." },
          ],
        },
        {
          titulo: "Auditoria de conformidade WCAG em produtos financeiros",
          descricao:
            "Como conduzir uma auditoria de acessibilidade que combina ferramenta automatizada e teste manual com leitor de tela, priorizando violações por impacto real e transformando o resultado num plano de correção com prazo e responsável.",
          nivelCognitivo: "APLICAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue conduzir uma auditoria de conformidade WCAG combinando ferramenta automatizada e revisão manual, sabendo que nenhuma ferramenta sozinha cobre todos os critérios.",
            "Consegue testar uma tela financeira crítica usando um leitor de tela real, não só simulando visualmente como ela deveria soar.",
            "Consegue priorizar violações de acessibilidade encontradas por impacto real na pessoa usuária, não só pela contagem bruta de ocorrências.",
            "Consegue redigir um plano de correção de acessibilidade com prazo e responsável, em vez de uma lista de problemas sem encaminhamento.",
          ],
          preRequisitos: ["Ética e limites de experimentação com dinheiro real"],
          errosComuns: [
            "Confiar só numa ferramenta automatizada de auditoria, que tipicamente cobre menos da metade dos critérios reais de WCAG.",
            "Testar navegação por leitor de tela só olhando o código em vez de realmente ouvir a leitura numa sessão de teste.",
            "Entregar uma lista de violações sem priorização, fazendo o time tratar um problema trivial com a mesma urgência de um bloqueador total.",
          ],
          criterioDominio:
            "A pessoa realiza uma auditoria de uma tela financeira crítica combinando ferramenta automatizada e teste manual com leitor de tela, documenta pelo menos cinco violações reais priorizadas por impacto, e entrega um plano de correção com prazo relativo, como imediato, próximo ciclo ou backlog, para cada uma.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Auditoria de conformidade WCAG", definicao: "Processo estruturado de verificação de uma interface contra os critérios de sucesso da WCAG, combinando ferramenta automatizada e avaliação manual." },
            { termo: "Cobertura de ferramenta automatizada", definicao: "Proporção dos critérios de acessibilidade que uma ferramenta consegue detectar sozinha, tipicamente parcial mesmo nas melhores ferramentas." },
            { termo: "Plano de correção de acessibilidade", definicao: "Documento que associa cada violação encontrada a uma prioridade, um prazo relativo e uma pessoa ou time responsável." },
          ],
          topicos: [
            { titulo: "Limites da auditoria automatizada de acessibilidade", descricao: "O que ferramentas conseguem e não conseguem detectar sozinhas." },
            { titulo: "Testando com leitor de tela de verdade, não só imaginando o resultado", descricao: "Diferença entre ler o código e ouvir a experiência real." },
            { titulo: "Priorizando violações por impacto real na pessoa usuária", descricao: "Critérios para não tratar tudo com a mesma urgência." },
            { titulo: "Estruturando um plano de correção com prazo e responsável", descricao: "Transformando uma lista de achados em um compromisso rastreável." },
            { titulo: "Auditoria de acessibilidade em fluxos com muitos dados numéricos", descricao: "Cuidados específicos de tabelas, gráficos e formulários financeiros." },
            { titulo: "Reauditoria e verificação de correção efetiva", descricao: "Confirmando que uma violação corrigida realmente resolveu o problema para quem usa tecnologia assistiva." },
          ],
        },
        {
          titulo: "Privacidade por design e padrões enganosos em interfaces financeiras",
          descricao:
            "Como aplicar privacidade desde a concepção a telas com dado financeiro pessoal, avaliar se um consentimento de dados é genuinamente claro, e reconhecer e substituir um padrão enganoso por uma alternativa que preserva o objetivo de negócio.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "ESPECIALISTA",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue aplicar o princípio de privacidade desde a concepção a uma tela que exibe ou solicita dado financeiro pessoal.",
            "Consegue avaliar se uma tela de consentimento de dados comunica de forma clara o que está sendo coletado e para qual finalidade, sem linguagem propositalmente confusa.",
            "Consegue identificar um padrão enganoso específico, como pré-seleção de opção que favorece o negócio ou dificuldade desproporcional para cancelar um serviço, numa interface financeira.",
            "Consegue propor uma alternativa de design que cumpre o mesmo objetivo de negócio sem recorrer a um padrão enganoso.",
          ],
          preRequisitos: ["Auditoria de conformidade WCAG em produtos financeiros"],
          errosComuns: [
            "Tratar a tela de consentimento de dados como um obstáculo legal a ser minimizado visualmente, em vez de uma comunicação genuína.",
            "Pré-selecionar por padrão a opção que mais beneficia o negócio num formulário de preferência de dado, contando com a inércia da pessoa usuária.",
            "Tornar o caminho de cancelamento de um serviço financeiro visivelmente mais longo ou confuso do que o caminho de contratação.",
          ],
          criterioDominio:
            "A pessoa audita uma tela de consentimento e um fluxo de cancelamento de um produto financeiro existente, identifica pelo menos dois padrões enganosos reais ou risco de privacidade por design mal aplicada, e propõe uma versão alternativa que preserva o objetivo de negócio sem recorrer a manipulação ou ocultação de informação.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Privacidade desde a concepção (privacy by design)", definicao: "Princípio de projetar um sistema para minimizar coleta e exposição de dado pessoal desde o início, não como correção posterior." },
            { termo: "Consentimento informado (dado pessoal)", definicao: "Concordância da pessoa titular dada com entendimento real do que está sendo coletado e para qual finalidade, não uma aceitação automática de texto não lido." },
            { termo: "Padrão enganoso (dark pattern) em finanças", definicao: "Prática de interface que dificulta uma ação contrária ao interesse do negócio, como cancelar, ou facilita desproporcionalmente uma ação favorável a ele, como assinar." },
            { termo: "Minimização de dado", definicao: "Princípio de coletar apenas o dado pessoal estritamente necessário para a finalidade declarada, evitando captura excessiva por precaução." },
          ],
          topicos: [
            { titulo: "Privacidade desde a concepção aplicada a telas financeiras", descricao: "Minimizando coleta e exposição de dado pessoal já na fase de design, não depois." },
            { titulo: "Avaliando clareza real de uma tela de consentimento de dados", descricao: "Diferenciando comunicação genuína de conformidade só formal." },
            { titulo: "Pré-seleção de opção e outros padrões enganosos de formulário", descricao: "Reconhecendo quando o padrão de opção favorece o negócio à custa da pessoa usuária." },
            { titulo: "Assimetria entre contratar e cancelar um serviço financeiro", descricao: "Por que o caminho de saída deveria ter o mesmo cuidado de design que o caminho de entrada." },
            { titulo: "Minimização de dado e o princípio de necessidade real", descricao: "Questionando cada campo de formulário quanto à sua real necessidade para a finalidade declarada." },
            { titulo: "Propondo alternativas de design sem padrão enganoso que ainda atendem ao negócio", descricao: "Conciliando objetivo comercial legítimo com respeito à autonomia da pessoa usuária." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Uma pesquisa completa de UX para um produto financeiro fictício, com entrevistas de jobs-to-be-done, persona documentada e arquitetura da informação validada por tree testing (fundamentos e estratégia).",
    "Um protótipo de alta fidelidade em Figma de um fluxo transacional completo, com componentes documentados em variants, design tokens alinhados ao código e especificação de handoff pronta para desenvolvimento (ferramentas e colaboração).",
    "Um design system acessível em miniatura, com tokens, cinco componentes documentados em todos os estados e paleta semântica validada para contraste (UX/UI especializado).",
    "Uma auditoria de acessibilidade seguida de um redesenho de fluxo de checkout ou KYC, com priorização de violações por severidade e plano de correção (UX/UI especializado e conformidade).",
    "Um plano de teste de usabilidade para um fluxo financeiro de alto risco, incluindo roteiro de tarefas, critérios de sucesso e um relatório de conformidade WCAG com achados priorizados (métricas, testes e conformidade).",
  ],
};

import type { CurriculoBlueprint } from "../schema";

export const slug = "fintech-fullstack-uxui";
export const aliases = [
  "fintech",
  "fintechs",
  "desenvolvedor fintech",
  "desenvolvedora fintech",
  "full-stack fintech",
  "full stack fintech",
  "programador de banco digital",
  "programadora de banco digital",
  "ux ui financeiro",
  "ux/ui para fintech",
  "design de produtos financeiros",
  "design para bancos digitais",
  "desenvolvedor de banco digital",
  "open finance",
  "open banking",
  "pix para desenvolvedores",
  "desenvolvedor de pagamentos",
  "gateway de pagamento",
  "ux designer fintech",
  "ui designer fintech",
  "produtos financeiros digitais",
  "desenvolvedor full-stack fintech",
  "designer de produtos financeiros",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "Desenvolvedor Full-Stack & UX/UI Designer Especialista em FinTechs",
  descricao:
    "Trilha completa para quem quer atuar construindo produtos financeiros: cobre frontend moderno (React/Next.js, com comparativo a Vue), backend e modelagem de dados para dinheiro (livro-razão, idempotência, auditoria), as integrações que movem o mercado brasileiro (Open Finance, PIX de verdade, gateways de pagamento, OAuth2 financeiro) e a especialidade de UX/UI para fintech (design systems acessíveis, dashboards analíticos, fluxos de alta conversão, KYC), fechando com projetos práticos de microcrédito, checkout e investimentos.",
  area: "Desenvolvimento Full-Stack e UX/UI para Produtos Financeiros",
  eixos: [
    {
      titulo: "Frontend moderno para produtos financeiros",
      descricao:
        "A base de interface para aplicações financeiras: componentização com React, o framework Next.js para performance e renderização, gerenciamento de estado de dados sensíveis e os requisitos de acessibilidade que uma tela financeira não pode ignorar.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Componentização com React e o ecossistema de front-end",
          descricao:
            "Como o React organiza interfaces em componentes reutilizáveis, o papel do DOM virtual, e um comparativo direto com o modelo de componentes do Vue para quem vai transitar entre os dois ecossistemas.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar como o DOM virtual do React decide o que redesenhar na tela sem recriar toda a árvore de elementos.",
            "Consegue comparar a abordagem de componentes do React (JSX, funções) com a de Single File Components do Vue, apontando pelo menos duas diferenças práticas.",
            "Consegue decidir quando dividir uma tela em componentes menores com base em responsabilidade única, não em tamanho arbitrário do arquivo.",
            "Consegue escrever um componente funcional com props tipadas que renderiza dados financeiros de forma condicional.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Achar que o DOM virtual é sempre mais rápido que manipular o DOM diretamente, quando na real depende do padrão de atualização da tela.",
            "Misturar lógica de negócio financeira dentro do componente de apresentação, dificultando testar as regras isoladamente do JSX.",
            "Confundir props (dados vindos de fora) com state (dados internos do componente) e tentar alterar uma prop diretamente.",
          ],
          criterioDominio:
            "A pessoa constrói um componente de extrato de transações que recebe uma lista via props, renderiza condicionalmente um estado vazio, e separa a formatação de valores monetários numa função pura testável isoladamente do componente.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "JSX", definicao: "Sintaxe que mistura marcação semelhante a HTML com JavaScript, compilada para chamadas de função que criam elementos React." },
            { termo: "DOM virtual", definicao: "Representação em memória da árvore de elementos que o React usa para calcular a menor quantidade de mudanças reais necessárias no DOM do navegador." },
            { termo: "Reatividade no Vue", definicao: "Mecanismo do Vue 3 baseado em Proxy que rastreia automaticamente quais dados um componente usa e o re-renderiza quando eles mudam." },
            { termo: "Componente controlado", definicao: "Componente cujo valor exibido é totalmente determinado pelo estado do React, não pelo próprio DOM do navegador." },
          ],
          topicos: [
            { titulo: "JSX e a criação declarativa de interfaces", descricao: "Como JSX se transforma em chamadas de React.createElement e por que isso importa para depurar problemas de renderização." },
            { titulo: "Props, composição e fluxo de dados unidirecional", descricao: "Como dados descem de componente pai para filho e por que o React não permite alterar props recebidas diretamente." },
            { titulo: "Comparativo: componentes React vs. Single File Components do Vue", descricao: "Diferenças de sintaxe (JSX vs. template), de modelo de reatividade e de curva de aprendizado entre as duas abordagens mais usadas no mercado." },
            { titulo: "Renderização condicional e listas de dados financeiros", descricao: "Padrões para exibir estados vazios, de carregamento e de erro em telas que mostram saldos e transações." },
            { titulo: "Ciclo de vida e efeitos com useEffect", descricao: "Quando um efeito colateral, como buscar dados de saldo, deve rodar, e os erros mais comuns de dependência incompleta." },
            { titulo: "Organização de componentes por domínio financeiro", descricao: "Estruturar pastas por funcionalidade (extrato, transferência, cartões) em vez de por tipo técnico de arquivo." },
          ],
        },
        {
          titulo: "Next.js: renderização, rotas e performance para aplicações financeiras",
          descricao:
            "As estratégias de renderização do Next.js (Server e Client Components, SSR, SSG, ISR), rotas protegidas e as métricas de performance que impactam diretamente a conversão em telas de checkout e onboarding.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue escolher entre Server Components e Client Components para uma tela financeira, justificando com base em interatividade e sensibilidade do dado.",
            "Consegue explicar a diferença entre SSR, SSG e ISR e indicar qual usar para uma página de cotações que muda a cada minuto.",
            "Consegue implementar rotas protegidas que exigem autenticação antes de exibir dados de conta.",
            "Consegue medir e interpretar métricas de Core Web Vitals numa tela de checkout, relacionando-as à taxa de conversão.",
          ],
          preRequisitos: ["Componentização com React e o ecossistema de front-end"],
          errosComuns: [
            "Buscar dados sensíveis, como saldo ou CPF, dentro de um Client Component, expondo chaves de API no navegador.",
            "Usar SSG para uma página cujo conteúdo financeiro muda a cada requisição, servindo dados desatualizados para quem usa o produto.",
            "Ignorar o impacto de um LCP alto numa tela de pagamento, onde cada segundo de atraso aumenta o abandono.",
          ],
          criterioDominio:
            "A pessoa implementa uma rota autenticada no App Router que busca dados de saldo num Server Component, delega a interação de transferência a um Client Component isolado, e justifica por escrito qual estratégia de renderização escolheu para cada parte da tela.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Server Component", definicao: "Componente renderizado no servidor, que nunca envia seu código JavaScript para o navegador, adequado para buscar dados sensíveis." },
            { termo: "SSR (Server-Side Rendering)", definicao: "Geração do HTML a cada requisição no servidor, útil para dados que mudam com frequência." },
            { termo: "ISR (Incremental Static Regeneration)", definicao: "Geração estática que é revalidada em intervalos definidos, sem exigir rebuild completo do site." },
            { termo: "Core Web Vitals", definicao: "Conjunto de métricas do Google (LCP, INP, CLS) que medem velocidade de carregamento, responsividade e estabilidade visual percebidas pela pessoa usuária." },
          ],
          topicos: [
            { titulo: "App Router: Server Components vs. Client Components", descricao: "Onde cada tipo de componente roda e como decidir a fronteira entre eles numa tela financeira." },
            { titulo: "Estratégias de renderização: SSR, SSG e ISR", descricao: "Trade-offs de frescor do dado, custo de servidor e velocidade percebida em cada estratégia." },
            { titulo: "Rotas protegidas e middleware de autenticação", descricao: "Como interceptar uma requisição antes de renderizar uma página que exige sessão válida." },
            { titulo: "Server Actions para operações financeiras simples", descricao: "Executando mutações no servidor sem criar uma rota de API separada para cada ação." },
            { titulo: "Otimização de imagens e fontes em telas de alta conversão", descricao: "Como o carregamento de assets pesados afeta diretamente o LCP numa tela de checkout." },
            { titulo: "Medindo Core Web Vitals e seu impacto na conversão", descricao: "Ferramentas de medição real e a relação estatística entre performance e abandono de fluxo." },
          ],
        },
        {
          titulo: "Gerenciamento de estado e dados assíncronos em telas transacionais",
          descricao:
            "Como decidir onde um dado financeiro deve viver (local, contexto, servidor), cachear com segurança e tratar de forma explícita os estados de carregamento, erro e corrida de requisições em telas transacionais.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue decidir quando usar estado local, contexto ou uma biblioteca de estado de servidor para um dado financeiro específico.",
            "Consegue implementar cache e revalidação de uma consulta de saldo sem exibir dado desatualizado como se fosse atual.",
            "Consegue tratar estados de carregamento, sucesso, erro e ausência de dados de forma explícita numa tela de extrato.",
            "Consegue evitar corrida de requisições quando a pessoa usuária troca de filtro rapidamente numa lista de transações.",
          ],
          preRequisitos: ["Next.js: renderização, rotas e performance para aplicações financeiras"],
          errosComuns: [
            "Guardar dado de servidor, como saldo ou cotação, em estado global do cliente sem estratégia de invalidação, criando divergência com o backend.",
            "Não tratar o estado de erro de uma requisição, deixando a tela travada em carregamento para sempre.",
            "Disparar uma nova requisição a cada tecla digitada num filtro sem debounce, sobrecarregando a API desnecessariamente.",
          ],
          criterioDominio:
            "A pessoa implementa uma lista de transações paginada com busca por período, usando uma biblioteca de estado de servidor para cache, revalidação em segundo plano e tratamento explícito de erro e de lista vazia.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Estado de servidor", definicao: "Dado que vive e é a fonte da verdade no backend, mas é temporariamente espelhado no cliente, como o saldo de uma conta." },
            { termo: "Stale-while-revalidate", definicao: "Estratégia de mostrar o dado em cache imediatamente enquanto busca a versão atualizada em segundo plano." },
            { termo: "Race condition (corrida de requisições)", definicao: "Quando duas requisições assíncronas retornam fora de ordem e a resposta mais antiga sobrescreve a mais nova na tela." },
            { termo: "Debounce", definicao: "Técnica de atrasar a execução de uma ação até que a pessoa usuária pare de disparar o evento por um tempo definido." },
          ],
          topicos: [
            { titulo: "Estado local vs. contexto vs. estado de servidor", descricao: "Critérios práticos para decidir onde um dado financeiro deve viver no frontend." },
            { titulo: "Cache, revalidação e o padrão stale-while-revalidate", descricao: "Como equilibrar velocidade percebida com frescor do dado exibido." },
            { titulo: "Estados explícitos: carregando, erro, vazio e sucesso", descricao: "Por que cada estado precisa de uma interface própria em vez de um spinner genérico." },
            { titulo: "Evitando race conditions em buscas e filtros", descricao: "Cancelamento de requisição e identificação da resposta mais recente." },
            { titulo: "Paginação e scroll infinito em listas de transações", descricao: "Trade-offs de performance e usabilidade entre os dois padrões." },
            { titulo: "Optimistic UI: atualizar a tela antes da confirmação do servidor", descricao: "Quando vale a pena assumir sucesso e como reverter se a operação falhar." },
          ],
        },
        {
          titulo: "Acessibilidade e internacionalização de interfaces financeiras",
          descricao:
            "Os critérios de WCAG mais relevantes para telas com números e formulários, navegação por teclado completa, e a formatação correta de moeda, data e número para diferentes localidades.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue auditar uma tela financeira contra os critérios de WCAG 2.1 nível AA mais relevantes para dados numéricos e formulários.",
            "Consegue implementar navegação por teclado completa num fluxo de transferência, incluindo foco visível e ordem lógica de tabulação.",
            "Consegue formatar moeda, data e número de forma correta para diferentes localidades sem hardcodear símbolos.",
            "Consegue avaliar se uma mensagem de erro de formulário é compreensível por leitor de tela, não só visualmente.",
          ],
          preRequisitos: ["Gerenciamento de estado e dados assíncronos em telas transacionais"],
          errosComuns: [
            "Usar apenas cor, como vermelho e verde, para indicar saldo negativo ou positivo, invisível para quem tem daltonismo.",
            "Hardcodear o símbolo de moeda e o formato de milhar em vez de usar APIs de internacionalização, quebrando em outras localidades.",
            "Esconder o indicador de foco do teclado sem oferecer uma alternativa visual, prejudicando quem navega sem mouse.",
          ],
          criterioDominio:
            "A pessoa realiza uma auditoria de acessibilidade numa tela de transferência existente, aponta pelo menos quatro violações reais de WCAG 2.1 AA e corrige o formulário para ser totalmente operável por teclado e leitor de tela.",
          tiposExercicio: ["PRATICA", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "WCAG", definicao: "Web Content Accessibility Guidelines, o padrão internacional de acessibilidade web mantido pelo W3C, com níveis A, AA e AAA." },
            { termo: "Contraste mínimo", definicao: "Razão de luminosidade entre texto e fundo exigida pela WCAG AA: 4,5:1 para texto normal e 3:1 para texto grande." },
            { termo: "Leitor de tela", definicao: "Software que converte conteúdo da tela em fala ou braile para pessoas com deficiência visual." },
            { termo: "Internacionalização (i18n)", definicao: "Prática de projetar um sistema para que ele possa ser adaptado a diferentes idiomas e formatos regionais sem reescrever a lógica." },
          ],
          topicos: [
            { titulo: "Critérios de WCAG 2.1 AA aplicáveis a dashboards financeiros", descricao: "Os critérios com maior impacto prático em telas com números, gráficos e formulários." },
            { titulo: "Navegação por teclado e ordem de foco em formulários", descricao: "Como garantir que toda ação transacional seja completável sem mouse." },
            { titulo: "Uso de ARIA em componentes customizados", descricao: "Anunciando corretamente modais, tooltips de saldo e componentes que não são elementos HTML nativos." },
            { titulo: "Contraste de cor e comunicação de estado além da cor", descricao: "Combinando cor com ícone e texto para comunicar positivo, negativo e alerta." },
            { titulo: "Formatação de moeda, data e número por localidade", descricao: "Uso correto da API Intl em vez de concatenar símbolos manualmente." },
            { titulo: "Mensagens de erro acessíveis em formulários transacionais", descricao: "Associando a mensagem de erro ao campo de forma que o leitor de tela a anuncie no momento certo." },
          ],
        },
      ],
    },
    {
      titulo: "Backend e modelagem de dados para sistemas financeiros",
      descricao:
        "Como construir APIs financeiras confiáveis: o panorama de linguagens de backend usadas no mercado, a modelagem de dados que trata dinheiro com seriedade (livro-razão, auditoria), o lugar do NoSQL numa fintech e autenticação de nível financeiro com OAuth2.",
      nivel: "INTERMEDIARIO",
      ordem: 1,
      modulos: [
        {
          titulo: "APIs com Node.js e o panorama de linguagens de backend financeiro",
          descricao:
            "O modelo de concorrência do Node.js e um comparativo honesto com Python (FastAPI/Django) e Java (Spring Boot) para o contexto específico de APIs que movimentam dinheiro.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar como o event loop do Node.js lida com múltiplas requisições sem criar uma thread por conexão.",
            "Consegue comparar Node.js, Python com FastAPI/Django e Java com Spring Boot em pelo menos três critérios relevantes para APIs financeiras: tipagem, concorrência e maturidade no setor bancário.",
            "Consegue justificar por que sistemas de core bancário legados frequentemente usam Java, enquanto novas fintechs frequentemente optam por Node.js ou Python.",
            "Consegue implementar uma rota de API REST com validação de entrada e resposta de erro padronizada.",
          ],
          preRequisitos: ["Acessibilidade e internacionalização de interfaces financeiras"],
          errosComuns: [
            "Achar que Node.js é sempre a escolha certa por ser popular, ignorando que operações com uso intenso de CPU, como cálculo de risco, bloqueiam o event loop.",
            "Confundir linguagem dinamicamente tipada com dispensa de validação, pulando validação de payload numa API que movimenta dinheiro.",
            "Achar que a escolha de linguagem é a decisão mais importante de arquitetura, ignorando modelagem de dados e consistência.",
          ],
          criterioDominio:
            "A pessoa implementa uma API REST em Node.js com pelo menos duas rotas, criar e consultar uma transação, com validação de payload e tratamento de erro padronizado, e escreve uma comparação justificando quando Java ou Python seriam preferíveis para o mesmo caso.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Event loop", definicao: "Mecanismo do Node.js que processa operações de entrada e saída de forma não bloqueante usando uma única thread principal e uma fila de callbacks." },
            { termo: "Operação bloqueante de CPU", definicao: "Processamento pesado, como hashing custoso, que ocupa a thread principal e impede o Node.js de atender outras requisições enquanto roda." },
            { termo: "Spring Boot", definicao: "Framework Java amplamente usado em sistemas bancários legados e novos, com forte tipagem estática e ecossistema maduro de transações." },
            { termo: "FastAPI", definicao: "Framework Python moderno para APIs, com tipagem via type hints e geração automática de documentação OpenAPI." },
          ],
          topicos: [
            { titulo: "O event loop e a natureza não bloqueante do Node.js", descricao: "Como uma única thread consegue atender milhares de conexões simultâneas." },
            { titulo: "Node.js vs. Python com FastAPI/Django vs. Java com Spring Boot", descricao: "Critérios de decisão prática: tipagem, ecossistema, concorrência e maturidade bancária." },
            { titulo: "Por que bancos tradicionais ainda dependem de Java no core bancário", descricao: "Estabilidade, tipagem estática e décadas de investimento em sistemas legados." },
            { titulo: "Estruturando rotas REST e validação de payload", descricao: "Organização de endpoints e validação de entrada antes de tocar em qualquer regra de negócio." },
            { titulo: "Tratamento padronizado de erros em API financeira", descricao: "Um formato consistente de erro que o frontend e outros serviços conseguem interpretar." },
            { titulo: "Limites do Node.js: quando isolar processamento pesado em outro serviço", descricao: "Sinais de que uma tarefa deveria sair do processo principal do Node.js." },
          ],
        },
        {
          titulo: "Modelagem de dados financeiros em bancos relacionais",
          descricao:
            "Como modelar dinheiro de forma correta num banco relacional: livro-razão de partidas dobradas, valores em centavos, tabelas append-only e trilha de auditoria imutável.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue modelar um livro-razão de partidas dobradas garantindo que a soma de débitos e créditos sempre feche em zero.",
            "Consegue justificar por que valores monetários devem ser armazenados como inteiros em centavos ou tipo DECIMAL, nunca como ponto flutuante.",
            "Consegue projetar uma tabela de lançamentos append-only em vez de atualizar o saldo diretamente numa coluna mutável.",
            "Consegue desenhar uma trilha de auditoria que registra quem alterou o quê e quando, sem depender de confiança no aplicativo.",
          ],
          preRequisitos: ["APIs com Node.js e o panorama de linguagens de backend financeiro"],
          errosComuns: [
            "Guardar valores monetários em coluna de ponto flutuante, introduzindo erro de arredondamento que se acumula ao longo de milhares de transações.",
            "Fazer UPDATE direto no saldo de uma conta em vez de derivar o saldo a partir do histórico imutável de lançamentos.",
            "Modelar uma única tabela de transação sem separar claramente o lançamento contábil de partida dobrada da representação visível à pessoa usuária.",
          ],
          criterioDominio:
            "A pessoa projeta e implementa o esquema de um livro-razão de partidas dobradas para uma carteira digital, com uma tabela de lançamentos append-only, e escreve uma consulta que calcula o saldo de uma conta somando os lançamentos, sem nenhuma coluna de saldo mutável.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Livro-razão (ledger)", definicao: "Registro contábil que armazena todos os lançamentos financeiros de forma cronológica e imutável, base para calcular saldos." },
            { termo: "Partida dobrada", definicao: "Princípio contábil em que todo lançamento gera um débito e um crédito de mesmo valor, mantendo o sistema sempre balanceado." },
            { termo: "Append-only", definicao: "Padrão de armazenamento em que registros só são inseridos, nunca atualizados ou apagados, preservando o histórico completo." },
            { termo: "Trilha de auditoria", definicao: "Registro imutável de quem fez o quê, quando e a partir de onde, usado para investigação e conformidade." },
          ],
          topicos: [
            { titulo: "Por que dinheiro nunca deve ser armazenado como ponto flutuante", descricao: "O problema de arredondamento binário e as alternativas seguras: inteiro em centavos ou DECIMAL." },
            { titulo: "Modelagem de livro-razão com partidas dobradas", descricao: "Como estruturar as tabelas para que todo lançamento tenha contrapartida." },
            { titulo: "Tabelas append-only e saldo derivado, não armazenado", descricao: "Calculando o saldo a partir do histórico em vez de manter uma coluna que pode divergir." },
            { titulo: "Constraints e transações ACID para consistência financeira", descricao: "Garantindo que um lançamento nunca fique parcialmente aplicado." },
            { titulo: "Trilha de auditoria e imutabilidade de registros", descricao: "Registrando autor, momento e origem de cada mudança de forma que não possa ser apagada." },
            { titulo: "Migrações de esquema em bancos financeiros sem downtime", descricao: "Estratégias para alterar tabelas críticas sem interromper transações em andamento." },
          ],
        },
        {
          titulo: "Dados não relacionais, cache e event sourcing em fintechs",
          descricao:
            "Quando um banco NoSQL é apropriado numa fintech, o padrão event sourcing aplicado a histórico de transações, e como usar cache sem comprometer a verdade do saldo.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue avaliar quando um banco NoSQL é apropriado numa fintech, como para perfil de usuário ou catálogo, e quando não é, como para saldo e lançamentos contábeis.",
            "Consegue explicar o padrão event sourcing e por que ele se encaixa naturalmente com o conceito de livro-razão.",
            "Consegue projetar uma estratégia de cache para dados de leitura frequente sem comprometer a consistência do saldo real.",
            "Consegue diferenciar consistência eventual de consistência forte e apontar onde cada uma é aceitável num sistema de pagamentos.",
          ],
          preRequisitos: ["Modelagem de dados financeiros em bancos relacionais"],
          errosComuns: [
            "Usar um banco NoSQL com consistência eventual como fonte da verdade para saldo de conta, permitindo leituras de dados desatualizados em decisões financeiras.",
            "Cachear um saldo sem invalidação adequada, exibindo valor incorreto logo após uma transação recente.",
            "Confundir escalável com adequado para dados financeiros críticos ao escolher a tecnologia de armazenamento.",
          ],
          criterioDominio:
            "A pessoa desenha a arquitetura de dados de uma funcionalidade, como o histórico de eventos de uma transação, usando event sourcing, indicando exatamente onde entra o banco relacional como fonte da verdade, onde entra o NoSQL para projeções de leitura e onde entra o cache, com a justificativa de consistência para cada camada.",
          tiposExercicio: ["PRATICA", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Event sourcing", definicao: "Padrão em que o estado de um sistema é reconstruído a partir de uma sequência imutável de eventos, em vez de armazenar apenas o estado atual." },
            { termo: "CQRS", definicao: "Separação entre o modelo usado para escrever dados e o modelo usado para ler dados, permitindo otimizar cada lado independentemente." },
            { termo: "Consistência eventual", definicao: "Garantia de que todas as réplicas de um dado convergem para o mesmo valor eventualmente, mas não necessariamente de forma imediata." },
            { termo: "Redis", definicao: "Banco de dados em memória usado tipicamente para cache, filas e limitação de taxa por sua baixíssima latência." },
          ],
          topicos: [
            { titulo: "Quando usar NoSQL numa fintech e quando evitar", descricao: "Critérios de decisão entre flexibilidade de esquema e garantias de consistência." },
            { titulo: "Event sourcing aplicado a histórico de transações", descricao: "Reconstruindo o estado atual a partir da sequência completa de eventos passados." },
            { titulo: "CQRS: separando modelo de escrita e modelo de leitura", descricao: "Otimizando cada lado da aplicação de forma independente." },
            { titulo: "Cache com Redis sem comprometer a verdade do saldo", descricao: "Estratégias de invalidação para que o cache nunca vire fonte de decisão financeira errada." },
            { titulo: "Rate limiting e proteção de APIs financeiras contra abuso", descricao: "Limitando a taxa de requisições para proteger endpoints sensíveis." },
            { titulo: "Consistência forte vs. eventual: onde cada uma é aceitável", descricao: "Mapeando quais operações da fintech toleram atraso de propagação e quais não toleram." },
          ],
        },
        {
          titulo: "Autenticação e OAuth2 aplicados a sistemas financeiros",
          descricao:
            "O fluxo Authorization Code com PKCE, o perfil de segurança FAPI que o Open Finance exige, e as boas práticas de armazenamento e renovação de tokens numa aplicação financeira.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue descrever o fluxo Authorization Code com PKCE e explicar por que ele é o recomendado para aplicações que lidam com dados financeiros.",
            "Consegue explicar o que o perfil FAPI exige além do OAuth2 padrão, como mTLS ou private_key_jwt e objetos de requisição assinados.",
            "Consegue avaliar os riscos de usar o fluxo implícito ou de armazenar tokens de acesso em armazenamento local do navegador numa aplicação financeira.",
            "Consegue projetar a expiração e renovação de tokens de acesso e de atualização equilibrando segurança e experiência de uso.",
          ],
          preRequisitos: ["Dados não relacionais, cache e event sourcing em fintechs"],
          errosComuns: [
            "Usar o fluxo implícito, hoje desaconselhado, numa aplicação nova, expondo o token diretamente na URL do navegador.",
            "Armazenar tokens de acesso em armazenamento local do navegador, tornando-os vulneráveis a ataques de scripting entre sites.",
            "Achar que usar OAuth2 automaticamente torna o sistema seguro, ignorando que a configuração correta é o que realmente protege.",
          ],
          criterioDominio:
            "A pessoa implementa o fluxo Authorization Code com PKCE numa aplicação de exemplo, armazena o token de forma segura em cookie protegido, implementa renovação via token de atualização, e explica por escrito quais exigências adicionais o perfil FAPI impõe para uma API de Open Finance.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "PKCE", definicao: "Extensão do OAuth2 que impede interceptação do código de autorização, obrigatória para aplicações públicas como SPAs e apps mobile." },
            { termo: "FAPI (Financial-grade API)", definicao: "Perfil de segurança da OpenID Foundation com exigências mais rígidas que o OAuth2 padrão, usado como base do Open Finance no Brasil e no mundo." },
            { termo: "mTLS (TLS mútuo)", definicao: "Autenticação mútua em que tanto cliente quanto servidor apresentam certificados, garantindo que só participantes autorizados acessem uma API financeira." },
            { termo: "Refresh token", definicao: "Credencial de longa duração usada para obter novos tokens de acesso sem exigir novo login da pessoa usuária." },
          ],
          topicos: [
            { titulo: "Fluxo Authorization Code com PKCE passo a passo", descricao: "As trocas de mensagens entre aplicação, servidor de autorização e usuário até obter um token." },
            { titulo: "Por que o fluxo implícito é desaconselhado hoje", descricao: "Os riscos de expor o token diretamente no fragmento da URL." },
            { titulo: "O perfil FAPI: exigências além do OAuth2 padrão", descricao: "Autenticação forte de cliente e assinatura de requisições exigidas para APIs financeiras." },
            { titulo: "Onde armazenar tokens com segurança no navegador", descricao: "Comparando cookies protegidos com outras formas de armazenamento no cliente." },
            { titulo: "Expiração, renovação e revogação de tokens", descricao: "Balanceando sessões curtas com uma experiência sem fricção excessiva." },
            { titulo: "Escopos e consentimento granular em APIs financeiras", descricao: "Limitando o que cada token autoriza a acessar, e não mais que isso." },
          ],
        },
      ],
    },
    {
      titulo: "Integrações de pagamentos e Open Finance no Brasil",
      descricao:
        "As integrações que definem uma fintech brasileira de verdade: a arquitetura regulatória do Open Finance, o funcionamento real do PIX por dentro, gateways de pagamento com cartão, e a idempotência que impede uma transação de ser cobrada duas vezes.",
      nivel: "INTERMEDIARIO",
      ordem: 2,
      modulos: [
        {
          titulo: "Open Finance Brasil: arquitetura, consentimento e conformidade",
          descricao:
            "O papel do Banco Central e do Diretório de Participantes, o fluxo de consentimento do ponto de vista de quem usa o produto, e os requisitos de segurança para uma instituição participar do ecossistema.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue explicar o papel do Banco Central, do Diretório de Participantes e das fases de implementação do Open Finance Brasil.",
            "Consegue descrever o fluxo de consentimento do ponto de vista da pessoa usuária, da instituição transmissora e da instituição receptora.",
            "Consegue identificar quais categorias de dados, como cadastrais, transacionais e de crédito, uma API de Open Finance expõe e sob quais condições.",
            "Consegue avaliar os requisitos de segurança que uma instituição precisa cumprir para se tornar participante do ecossistema.",
          ],
          preRequisitos: ["Autenticação e OAuth2 aplicados a sistemas financeiros"],
          errosComuns: [
            "Achar que Open Finance é só uma API pública qualquer, ignorando que exige credenciamento, certificação e adesão a um padrão técnico regulado.",
            "Confundir consentimento dado uma vez com acesso permanente, quando na verdade o consentimento tem prazo e escopo definidos e é revogável.",
            "Ignorar que o dado só pode ser compartilhado nas condições exatas autorizadas pela pessoa titular, tratando a API como um acesso irrestrito à conta.",
          ],
          criterioDominio:
            "A pessoa desenha o diagrama de sequência completo de um fluxo de compartilhamento de dados via Open Finance, do consentimento na instituição receptora até o retorno dos dados pela transmissora, identificando corretamente os papéis de cada participante e os pontos onde a autenticação FAPI entra.",
          tiposExercicio: ["LEITURA", "QUESTAO", "PRATICA"],
          glossario: [
            { termo: "Open Finance Brasil", definicao: "Iniciativa regulada pelo Banco Central que obriga instituições financeiras a compartilhar dados e iniciar pagamentos mediante consentimento explícito da pessoa titular." },
            { termo: "Diretório de Participantes", definicao: "Registro central de todas as instituições autorizadas a participar do Open Finance, usado para validar identidade entre participantes." },
            { termo: "Instituição transmissora", definicao: "A instituição que detém o dado da pessoa cliente e o compartilha mediante consentimento." },
            { termo: "Instituição receptora", definicao: "A instituição que solicita e recebe os dados compartilhados para oferecer um novo serviço à pessoa cliente." },
          ],
          topicos: [
            { titulo: "Histórico e fases do Open Finance Brasil", descricao: "Como a implementação foi dividida em fases, de dados cadastrais até iniciação de pagamento." },
            { titulo: "O papel do Banco Central e do Diretório de Participantes", descricao: "Quem regula, quem participa e como a identidade entre instituições é validada." },
            { titulo: "O fluxo de consentimento do ponto de vista da pessoa usuária", descricao: "As telas e decisões que a pessoa vê ao autorizar o compartilhamento de seus dados." },
            { titulo: "Categorias de dados: cadastrais, transacionais e de crédito", descricao: "O que cada categoria expõe e as restrições de uso específicas de cada uma." },
            { titulo: "Iniciação de pagamento via Open Finance", descricao: "Como uma instituição receptora pode iniciar um pagamento em nome da pessoa titular, com consentimento." },
            { titulo: "Requisitos de segurança e certificação para participantes", descricao: "O que uma instituição precisa comprovar tecnicamente antes de entrar no ecossistema." },
          ],
        },
        {
          titulo: "PIX por dentro: arquitetura e ciclo de vida de uma transação",
          descricao:
            "O funcionamento real do PIX: o papel do SPI e do DICT, a mensageria ISO 20022, os tipos de chave, os formatos de QR Code e os limites reais da reversibilidade de uma transação.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue descrever o papel do SPI e do DICT na liquidação e no roteamento de uma transação PIX.",
            "Consegue explicar o ciclo de vida completo de um PIX, do envio da mensagem de ordem de pagamento até a confirmação de liquidação, incluindo o requisito regulatório de liquidação em poucos segundos.",
            "Consegue diferenciar os tipos de chave PIX, como CPF/CNPJ, e-mail, telefone e chave aleatória, e os riscos de cada uma.",
            "Consegue explicar a diferença entre PIX Cobrança, QR Code estático ou dinâmico e PIX Automático.",
          ],
          preRequisitos: ["Open Finance Brasil: arquitetura, consentimento e conformidade"],
          errosComuns: [
            "Achar que o PIX é processado pelos próprios bancos ponta a ponta, sem entender que o SPI, operado pelo Banco Central, faz a liquidação centralizada em tempo real.",
            "Confundir a chave PIX com o número da conta em si, quando na verdade a chave é só um apelido resolvido pelo DICT para os dados bancários reais.",
            "Achar que um PIX pode ser cancelado como uma transferência tradicional, ignorando que a liquidação em tempo real limita o estorno a mecanismos específicos.",
          ],
          criterioDominio:
            "A pessoa desenha o fluxo ponta a ponta de um PIX, cobrindo chave, DICT, SPI e mensageria ISO 20022, explicando cada etapa, e implementa a geração de um payload de QR Code estático seguindo o padrão BR Code.",
          tiposExercicio: ["LEITURA", "QUESTAO", "PRATICA", "PROJETO"],
          glossario: [
            { termo: "SPI (Sistema de Pagamentos Instantâneos)", definicao: "Infraestrutura operada pelo Banco Central que processa e liquida transações PIX em tempo real, 24 horas por dia." },
            { termo: "DICT (Diretório de Identificadores de Contas Transacionais)", definicao: "Base de dados que associa uma chave PIX aos dados reais da conta bancária correspondente." },
            { termo: "ISO 20022", definicao: "Padrão internacional de mensageria financeira; o PIX usa mensagens de ordem de pagamento e de confirmação de liquidação baseadas nesse padrão." },
            { termo: "BR Code", definicao: "Padrão brasileiro de QR Code para pagamentos, baseado no padrão EMV, usado tanto em PIX estático quanto dinâmico." },
            { termo: "MED (Mecanismo Especial de Devolução)", definicao: "Procedimento para solicitar devolução de um PIX em casos de fraude ou golpe comprovado." },
          ],
          topicos: [
            { titulo: "O papel do Banco Central, do SPI e a liquidação em tempo real", descricao: "Como uma transação é liquidada de forma centralizada em segundos, todos os dias do ano." },
            { titulo: "DICT e os tipos de chave PIX", descricao: "CPF/CNPJ, e-mail, telefone e chave aleatória: vantagens e riscos de cada tipo." },
            { titulo: "Mensageria ISO 20022 na prática", descricao: "As mensagens de ordem de pagamento e de confirmação que circulam entre as instituições e o SPI." },
            { titulo: "QR Code estático vs. dinâmico e o padrão BR Code", descricao: "Diferenças de uso, validade e informações embutidas em cada tipo de código." },
            { titulo: "PIX Cobrança e PIX Automático: pagamentos recorrentes", descricao: "Como esses mecanismos resolvem cobranças previsíveis e assinaturas sem cartão." },
            { titulo: "Devolução, MED e os limites da reversibilidade do PIX", descricao: "O que é possível reverter, por qual canal e dentro de qual prazo." },
          ],
        },
        {
          titulo: "Gateways de pagamento, cartões e antifraude",
          descricao:
            "Tokenização de cartão, checkout transparente, autenticação adicional com 3D Secure, e como um score de antifraude decide entre aprovar, negar ou colocar uma transação em análise manual.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue explicar o que é tokenização de cartão e por que ela reduz o escopo de conformidade PCI DSS de uma aplicação.",
            "Consegue descrever o papel do 3D Secure na autenticação de uma compra com cartão e quando ele costuma ser acionado.",
            "Consegue projetar um fluxo de checkout transparente que nunca armazena o número completo do cartão nos próprios servidores.",
            "Consegue explicar como um score de antifraude é usado para aprovar, negar ou colocar uma transação em análise manual.",
          ],
          preRequisitos: ["PIX por dentro: arquitetura e ciclo de vida de uma transação"],
          errosComuns: [
            "Armazenar ou registrar em log o número completo do cartão em texto puro, violando o PCI DSS e criando um risco grave de vazamento.",
            "Achar que a integração de pagamento é só chamar uma API, ignorando conciliação, estornos, chargebacks e disputas.",
            "Tratar o resultado do antifraude como binário, aprovado ou negado, quando na prática existe a faixa de análise manual que precisa de um fluxo próprio.",
          ],
          criterioDominio:
            "A pessoa implementa um fluxo de checkout transparente que tokeniza os dados do cartão diretamente no gateway, sem esses dados passarem pelo próprio backend, trata os três desfechos possíveis de aprovado, negado e em análise, e simula a conciliação entre o relatório do gateway e o próprio livro-razão.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Tokenização de cartão", definicao: "Substituição do número real do cartão por um token opaco, usado nas transações seguintes sem expor o dado sensível novamente." },
            { termo: "PCI DSS", definicao: "Padrão de segurança da indústria de cartões de pagamento que define requisitos para quem armazena, processa ou transmite dados de cartão." },
            { termo: "3D Secure", definicao: "Protocolo de autenticação adicional, como senha ou biometria, exigido pela bandeira do cartão para reduzir fraude em compras online." },
            { termo: "Chargeback", definicao: "Contestação de uma cobrança feita pelo portador do cartão junto ao emissor, que pode reverter o valor para o comprador." },
            { termo: "Conciliação financeira", definicao: "Processo de comparar os registros internos com os relatórios de liquidação do gateway ou adquirente para garantir que os valores batem." },
          ],
          topicos: [
            { titulo: "Tokenização de cartão e redução do escopo PCI DSS", descricao: "Como delegar o manuseio do dado sensível ao gateway reduz a responsabilidade de conformidade da própria aplicação." },
            { titulo: "Checkout transparente: nunca tocar no número real do cartão", descricao: "Arquitetura de campos isolados que enviam o dado direto ao gateway." },
            { titulo: "3D Secure e autenticação adicional na compra", descricao: "Quando esse passo extra é acionado e o que ele muda na experiência de pagamento." },
            { titulo: "Antifraude: score, regras e análise manual", descricao: "Como sinais de comportamento alimentam uma pontuação de risco por transação." },
            { titulo: "Chargebacks e disputas do ponto de vista técnico", descricao: "O fluxo de contestação e o que o sistema precisa registrar para responder a uma disputa." },
            { titulo: "Conciliação entre gateway, adquirente e livro-razão interno", descricao: "Garantindo que o dinheiro que chegou bate com o que o sistema esperava receber." },
          ],
        },
        {
          titulo: "Idempotência e confiabilidade em APIs de pagamento",
          descricao:
            "Como garantir que uma operação de pagamento nunca seja processada duas vezes, mesmo sob falha de rede, usando chaves de idempotência, tratamento de timeout e retries seguros.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue implementar uma chave de idempotência que impede que uma transação seja processada duas vezes numa nova tentativa de rede.",
            "Consegue explicar por que idempotência é diferente de simplesmente evitar cliques duplos na interface.",
            "Consegue projetar o tratamento de timeout numa chamada de pagamento, decidindo entre reconsultar o status e reenviar a operação.",
            "Consegue avaliar os riscos de uma API de pagamento que não é idempotente sob falha de rede.",
          ],
          preRequisitos: ["Gateways de pagamento, cartões e antifraude"],
          errosComuns: [
            "Achar que desabilitar o botão após o clique resolve o problema de duplicidade, ignorando que a rede pode reenviar a mesma requisição de forma independente da interface.",
            "Gerar uma nova chave de idempotência a cada tentativa de repetição, anulando completamente a proteção que ela deveria oferecer.",
            "Tratar timeout como falha definitiva e reenviar a operação sem antes checar se ela já foi processada do outro lado.",
          ],
          criterioDominio:
            "A pessoa implementa um endpoint de criação de transação que aceita um cabeçalho de chave de idempotência, armazena a chave junto com o resultado da primeira execução, e devolve exatamente a mesma resposta em tentativas repetidas dentro da janela de validade, incluindo o caso de timeout seguido de reconsulta.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Idempotência", definicao: "Propriedade de uma operação que produz o mesmo resultado final independentemente de ser executada uma ou várias vezes com os mesmos parâmetros." },
            { termo: "Chave de idempotência", definicao: "Identificador único gerado pelo cliente e enviado numa requisição para que o servidor detecte e ignore repetições da mesma operação." },
            { termo: "Timeout ambíguo", definicao: "Situação em que o cliente não recebe resposta dentro do prazo, sem saber se a operação foi ou não processada do outro lado." },
            { termo: "Reconciliação assíncrona", definicao: "Verificação posterior, geralmente automatizada, que compara o estado esperado com o estado real para corrigir divergências." },
          ],
          topicos: [
            { titulo: "O que torna uma operação idempotente de verdade", descricao: "A diferença entre proteção na interface e garantia real no servidor." },
            { titulo: "Implementando chaves de idempotência do lado do servidor", descricao: "Armazenamento da chave e do resultado associado, com janela de expiração." },
            { titulo: "Tratando timeout: reconsultar antes de reenviar", descricao: "Como verificar o estado real de uma operação antes de assumir que ela falhou." },
            { titulo: "Retries com espera exponencial em chamadas financeiras", descricao: "Evitando sobrecarregar um serviço já instável com tentativas imediatas em sequência." },
            { titulo: "Janelas de expiração de chave de idempotência", descricao: "Por quanto tempo uma chave deve continuar protegendo contra repetição." },
            { titulo: "Idempotência de interface vs. idempotência de API", descricao: "Por que as duas camadas de proteção são necessárias e nenhuma substitui a outra." },
          ],
        },
      ],
    },
    {
      titulo: "UX/UI especializado para produtos financeiros",
      descricao:
        "A especialidade de design que separa um produto financeiro genérico de um confiável: design systems acessíveis, dashboards que comunicam dados financeiros com clareza, fluxos transacionais de alta conversão e onboarding com KYC que não afugenta quem usa o produto.",
      nivel: "AVANCADO",
      ordem: 3,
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
          preRequisitos: ["Idempotência e confiabilidade em APIs de pagamento"],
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
      titulo: "Projetos práticos integradores em produtos fintech",
      descricao:
        "Consolidar frontend, backend, integrações de pagamento e UX/UI especializado em três projetos completos de fintech, mais um módulo final de observabilidade e conformidade antes de qualquer lançamento em produção.",
      nivel: "ESPECIALIZACAO",
      ordem: 4,
      modulos: [
        {
          titulo: "Projeto: plataforma de microcrédito ponta a ponta",
          descricao:
            "Planejar e construir a jornada completa de um produto de microcrédito: onboarding com KYC, análise de risco simplificada, máquina de estados da solicitação e telas de acompanhamento do empréstimo.",
          nivelCognitivo: "CRIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 420,
          objetivosAprendizagem: [
            "Consegue planejar a jornada completa de um produto de microcrédito, do onboarding com KYC até a liberação e cobrança do valor.",
            "Consegue modelar uma análise de risco simplificada que decide aprovação, valor e taxa de um empréstimo.",
            "Consegue implementar o backend de uma solicitação de crédito com estados explícitos, como solicitado, em análise, aprovado, negado, liberado e quitado.",
            "Consegue projetar as telas de acompanhamento do empréstimo, incluindo parcelas, atraso e quitação antecipada, de forma clara para quem nunca contratou crédito.",
          ],
          preRequisitos: ["Onboarding, KYC e segurança percebida no design"],
          errosComuns: [
            "Modelar o empréstimo como um único registro mutável em vez de uma máquina de estados com transições e histórico auditável.",
            "Aprovar ou negar crédito sem registrar o motivo da decisão, dificultando explicá-la depois, inclusive para exigências regulatórias.",
            "Desenhar a tela de parcelas em atraso de forma punitiva ou confusa, aumentando ansiedade sem ajudar a pessoa a regularizar a situação.",
          ],
          criterioDominio:
            "A pessoa entrega um protótipo funcional de frontend e backend simulado de solicitação de microcrédito, com máquina de estados explícita, cálculo de parcelas e telas de acompanhamento acessíveis, incluindo o caminho de atraso e o de quitação antecipada.",
          tiposExercicio: ["PROJETO", "PRATICA", "LEITURA"],
          glossario: [
            { termo: "Microcrédito", definicao: "Modalidade de empréstimo de baixo valor voltada geralmente a pessoas ou pequenos negócios com acesso limitado ao crédito tradicional." },
            { termo: "Máquina de estados", definicao: "Modelo que define os estados possíveis de uma entidade e as transições válidas entre eles, evitando estados inconsistentes." },
            { termo: "Score de crédito", definicao: "Pontuação calculada a partir de variáveis de risco, usada para decidir aprovação, limite e taxa de um empréstimo." },
            { termo: "Quitação antecipada", definicao: "Pagamento do saldo devedor total antes do prazo original, geralmente com desconto proporcional de juros futuros." },
          ],
          topicos: [
            { titulo: "Jornada completa de um produto de microcrédito", descricao: "Do primeiro contato até a quitação, mapeando cada etapa e decisão." },
            { titulo: "Máquina de estados de uma solicitação de crédito", descricao: "Definindo estados válidos e as transições permitidas entre eles." },
            { titulo: "Cálculo de parcelas, juros e simulação antes da contratação", descricao: "Mostrando o custo real do crédito antes de a pessoa se comprometer." },
            { titulo: "Score de risco simplificado e decisão de aprovação", descricao: "Combinando variáveis de risco numa decisão explicável." },
            { titulo: "Telas de acompanhamento: parcelas, atraso e quitação antecipada", descricao: "Comunicando o estado do empréstimo de forma clara e não punitiva." },
            { titulo: "Auditoria e explicabilidade da decisão de crédito", descricao: "Registrando o motivo de cada aprovação ou negação para consulta futura." },
          ],
        },
        {
          titulo: "Projeto: checkout transparente com gateway de pagamento",
          descricao:
            "Construir um checkout que tokeniza dados de cartão diretamente com o gateway, implementa idempotência real na cobrança, trata os desfechos de pagamento na interface e concilia com o livro-razão interno.",
          nivelCognitivo: "CRIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 420,
          objetivosAprendizagem: [
            "Consegue implementar um checkout que tokeniza dados de cartão diretamente com o gateway, sem esses dados passarem pelo backend próprio.",
            "Consegue implementar idempotência real na criação da cobrança, cobrindo o caso de reenvio por timeout de rede.",
            "Consegue tratar e exibir de forma clara os três desfechos de pagamento, aprovado, negado e em análise, na interface.",
            "Consegue implementar a conciliação básica entre a notificação assíncrona do gateway e o livro-razão interno da aplicação.",
          ],
          preRequisitos: ["Projeto: plataforma de microcrédito ponta a ponta"],
          errosComuns: [
            "Deixar o número do cartão passar pelo servidor próprio só para validar, ampliando desnecessariamente o escopo de PCI DSS.",
            "Confiar apenas na resposta síncrona da chamada de pagamento e ignorar a notificação assíncrona de confirmação do gateway.",
            "Duplicar uma cobrança por não implementar a chave de idempotência na criação da transação.",
          ],
          criterioDominio:
            "A pessoa entrega um checkout transparente funcional com tokenização feita diretamente pelo cliente, chave de idempotência na criação da cobrança, tratamento assíncrono via notificação do gateway, e uma rotina de conciliação que compara os lançamentos do gateway com os do livro-razão interno.",
          tiposExercicio: ["PROJETO", "PRATICA", "QUESTAO"],
          glossario: [
            { termo: "Checkout transparente", definicao: "Fluxo de pagamento em que os campos de cartão ficam visualmente dentro do site da loja, mas os dados são enviados diretamente ao gateway, nunca ao servidor da loja." },
            { termo: "Webhook", definicao: "Notificação assíncrona enviada pelo gateway ao servidor da aplicação quando o status de um pagamento muda." },
            { termo: "Escopo PCI DSS", definicao: "Conjunto de sistemas que tocam dados de cartão e que, por isso, precisam seguir os controles de segurança exigidos pelo padrão." },
          ],
          topicos: [
            { titulo: "Tokenização direta pelo cliente com o SDK do gateway", descricao: "Enviando o dado de cartão para o gateway sem passar pelo backend da aplicação." },
            { titulo: "Idempotência na criação da cobrança", descricao: "Garantindo que uma tentativa repetida nunca gere uma segunda cobrança." },
            { titulo: "Tratando os três desfechos: aprovado, negado e em análise", descricao: "Cada desfecho exige uma interface e um próximo passo diferente." },
            { titulo: "Webhooks de confirmação assíncrona de pagamento", descricao: "Recebendo e validando a notificação que confirma o resultado final da cobrança." },
            { titulo: "Conciliação entre gateway e livro-razão interno", descricao: "Comparando os relatórios de liquidação com os lançamentos internos." },
            { titulo: "Tela de erro de pagamento que orienta em vez de só informar", descricao: "Transformando uma falha técnica numa próxima ação clara para a pessoa usuária." },
          ],
        },
        {
          titulo: "Projeto: dashboard de investimentos e criptoativos",
          descricao:
            "Integrar cotações em tempo real, apresentar rentabilidade e risco de forma responsável, e aplicar avisos de risco proporcionais para ativos de alta volatilidade como criptoativos.",
          nivelCognitivo: "CRIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 390,
          objetivosAprendizagem: [
            "Consegue integrar uma fonte de cotações em tempo real e atualizar a interface sem causar oscilação visual desconfortável.",
            "Consegue apresentar rentabilidade e risco de uma carteira de forma que não induza a pessoa a decisões precipitadas.",
            "Consegue projetar a exibição de ativos de alta volatilidade, como criptoativos, com avisos de risco claros e proporcionais.",
            "Consegue implementar a atualização de estado do frontend de forma performática mesmo com muitas atualizações de preço por segundo.",
          ],
          preRequisitos: ["Projeto: checkout transparente com gateway de pagamento"],
          errosComuns: [
            "Atualizar a tela a cada mudança de preço sem nenhum controle de frequência, causando piscar excessivo e prejudicando a leitura.",
            "Apresentar rentabilidade só em termos percentuais otimistas, sem contextualizar risco ou volatilidade histórica.",
            "Tratar criptoativos com a mesma linguagem visual de investimentos de renda fixa, escondendo o nível de risco real.",
          ],
          criterioDominio:
            "A pessoa entrega um dashboard que consome uma fonte de cotações simulada em tempo real, atualiza a interface com controle de frequência adequado, exibe rentabilidade e volatilidade lado a lado, e aplica avisos de risco proporcionais para ativos de alta volatilidade.",
          tiposExercicio: ["PROJETO", "PRATICA", "QUESTAO"],
          glossario: [
            { termo: "Throttling", definicao: "Técnica de limitar a frequência com que uma ação, como atualizar a tela, é executada, mesmo que o evento de origem ocorra com mais frequência." },
            { termo: "Volatilidade", definicao: "Medida de quanto o preço de um ativo varia num período, usada como indicador de risco." },
            { termo: "Criptoativo", definicao: "Ativo digital baseado em tecnologia de registro distribuído, com risco e regulação distintos de investimentos tradicionais." },
            { termo: "WebSocket", definicao: "Protocolo de comunicação que mantém uma conexão aberta entre cliente e servidor, usado para enviar atualizações de preço em tempo real sem repetidas requisições." },
          ],
          topicos: [
            { titulo: "Consumindo cotações em tempo real com WebSocket", descricao: "Mantendo uma conexão aberta para receber atualizações de preço sem repetidas requisições." },
            { titulo: "Throttling de atualização de interface sob alta frequência de dados", descricao: "Limitando a taxa de re-renderização sem atrasar informação relevante." },
            { titulo: "Apresentando rentabilidade e risco lado a lado", descricao: "Evitando que só o ganho potencial apareça em destaque na tela." },
            { titulo: "Avisos de risco proporcionais para ativos de alta volatilidade", descricao: "Calibrando o alerta ao nível real de risco do ativo, sem exagero nem omissão." },
            { titulo: "Gráficos de série temporal de preço com boa performance", descricao: "Renderizando muitos pontos de dado sem travar a interação da pessoa usuária." },
            { titulo: "Acessibilidade em dados que mudam constantemente na tela", descricao: "Garantindo que atualizações frequentes não quebrem a experiência de leitor de tela." },
          ],
        },
        {
          titulo: "Observabilidade, conformidade e lançamento em produção",
          descricao:
            "Definir métricas e alertas essenciais para pagamentos em produção, montar um checklist mínimo de conformidade, e planejar um plano de rollback antes de lançar qualquer funcionalidade financeira nova.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "ESPECIALISTA",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue definir métricas e alertas essenciais para um sistema de pagamentos em produção, como latência, taxa de erro e transações pendentes.",
            "Consegue montar um checklist de conformidade mínimo, cobrindo LGPD, PCI DSS e requisitos de Open Finance, antes de lançar uma funcionalidade financeira nova.",
            "Consegue planejar um plano de rollback para uma mudança em produção que afeta lançamentos financeiros.",
            "Consegue avaliar criticamente os três projetos anteriores da trilha, microcrédito, checkout e dashboard, contra esse checklist de lançamento.",
          ],
          preRequisitos: ["Projeto: dashboard de investimentos e criptoativos"],
          errosComuns: [
            "Lançar uma funcionalidade financeira em produção sem alertas de taxa de erro, descobrindo problemas só pela reclamação de clientes.",
            "Tratar conformidade, como LGPD e PCI DSS, como etapa final de checklist em vez de requisito desde o design da funcionalidade.",
            "Não ter um plano de rollback testado, descobrindo apenas durante o incidente que reverter é mais arriscado do que corrigir para frente.",
          ],
          criterioDominio:
            "A pessoa aplica um checklist de observabilidade e conformidade a um dos projetos anteriores da trilha, identifica pelo menos três lacunas reais, e propõe métricas, alertas e um plano de rollback concretos para corrigi-las antes de um lançamento hipotético.",
          tiposExercicio: ["LEITURA", "QUESTAO", "PROJETO", "PRATICA"],
          glossario: [
            { termo: "Observabilidade", definicao: "Capacidade de entender o estado interno de um sistema em produção a partir de métricas, logs e traces expostos por ele." },
            { termo: "LGPD", definicao: "Lei Geral de Proteção de Dados, legislação brasileira que regula o tratamento de dados pessoais, incluindo dados financeiros sensíveis." },
            { termo: "Plano de rollback", definicao: "Procedimento definido antecipadamente para reverter uma mudança em produção caso ela cause um problema grave." },
            { termo: "Feature flag", definicao: "Mecanismo que permite ativar ou desativar uma funcionalidade em produção sem precisar de um novo deploy, útil para lançamentos graduais." },
          ],
          topicos: [
            { titulo: "Métricas essenciais de um sistema de pagamentos em produção", descricao: "Latência, taxa de erro e volume de transações pendentes como sinais vitais do sistema." },
            { titulo: "Alertas acionáveis vs. alertas que ninguém lê", descricao: "Configurando notificações que realmente levam a uma ação, não ruído constante." },
            { titulo: "Checklist de conformidade: LGPD, PCI DSS e Open Finance", descricao: "O mínimo que precisa estar resolvido antes de qualquer lançamento financeiro." },
            { titulo: "Planejando e testando um plano de rollback", descricao: "Garantindo que reverter uma mudança seja uma opção real, não só teórica." },
            { titulo: "Feature flags para lançamento gradual de funcionalidades financeiras", descricao: "Reduzindo o raio de impacto de um problema ao lançar para uma fração da base primeiro." },
            { titulo: "Revisão crítica dos projetos da trilha contra o checklist de lançamento", descricao: "Aplicando tudo o que foi aprendido para encontrar lacunas reais nos próprios projetos construídos." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Uma plataforma de microcrédito com máquina de estados de solicitação, cálculo de parcelas e score de risco simplificado (projeto integrador).",
    "Um checkout transparente integrado a um gateway de pagamento, com tokenização direta pelo cliente, idempotência e conciliação com o livro-razão (projeto integrador).",
    "Um dashboard de investimentos e criptoativos com cotações em tempo real, controle de frequência de atualização e avisos de risco proporcionais (projeto integrador).",
    "Um design system acessível em miniatura, com tokens, cinco componentes documentados e paleta semântica validada por contraste (UX/UI).",
    "Uma auditoria de acessibilidade seguida de um redesenho de fluxo de checkout com redução de atrito medida pela queda no funil (UX/UI).",
    "Uma API REST em Node.js com modelagem de livro-razão de partidas dobradas e trilha de auditoria completa (backend).",
  ],
};

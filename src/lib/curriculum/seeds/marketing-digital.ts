import type { CurriculoBlueprint } from "../schema";

export const slug = "marketing-digital";
export const aliases = [
  "marketing digital",
  "marketing",
  "marketing online",
  "aprender marketing digital",
  "marketing para internet",
  "publicidade digital",
  "marketing de performance",
  "growth marketing",
  "mídia paga",
  "midia paga",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "Marketing Digital",
  descricao:
    "Trilha completa de marketing digital: da estratégia (persona, posicionamento, funil de vendas) até a execução técnica em SEO, marketing de conteúdo, mídia paga (Google Ads e Meta Ads), redes sociais, e-mail marketing e web analytics, com foco em métricas acionáveis e decisões orientadas a dados em cada etapa.",
  area: "Marketing Digital",
  eixos: [
    {
      titulo: "Fundamentos de marketing digital e estratégia",
      descricao:
        "Base estratégica que sustenta qualquer ação de marketing digital: como o funil de vendas organiza a jornada de compra, como pesquisar e construir personas a partir de dados reais, como definir posicionamento e proposta de valor defensáveis, e como transformar tudo isso em um plano com metas e indicadores mensuráveis.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Fundamentos do marketing digital e o funil de vendas",
          descricao:
            "Panorama do marketing digital como disciplina orientada a dados: o que o diferencia do marketing de massa tradicional, o modelo de funil (topo, meio e fundo) e frameworks correlatos como AARRR e o flywheel, usados para mapear a jornada do cliente e escolher a métrica certa em cada etapa.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar a diferença entre marketing digital orientado a dados e marketing de massa tradicional.",
            "Consegue posicionar uma ação de marketing concreta dentro das etapas de topo, meio e fundo de funil.",
            "Consegue diferenciar o funil clássico do framework AARRR (aquisição, ativação, retenção, receita, indicação).",
            "Consegue associar a métrica de negócio correta a cada etapa da jornada do cliente.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Tratar toda ação de marketing como se fosse de fundo de funil, cobrando conversão de conteúdo que serve para atrair (topo).",
            "Confundir alcance (métrica de topo de funil) com intenção de compra (métrica de fundo de funil) ao avaliar uma campanha.",
            "Ignorar a etapa de retenção e tratar a venda como o ponto final da jornada do cliente.",
            "Aplicar o mesmo discurso de venda para pessoas em estágios diferentes de consciência do problema.",
          ],
          criterioDominio:
            "A pessoa mapeia, para uma empresa fictícia dada, pelo menos três ações de marketing distintas em suas respectivas etapas do funil, justificando a métrica de sucesso apropriada para cada uma.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Funil de vendas", definicao: "Modelo que representa as etapas pelas quais uma pessoa passa desde o primeiro contato com uma marca até a conversão em cliente." },
            { termo: "Topo de funil (ToFu)", definicao: "Etapa de atração, voltada a pessoas que ainda não reconhecem um problema ou necessidade específica." },
            { termo: "Fundo de funil (BoFu)", definicao: "Etapa de decisão, voltada a pessoas prontas para comparar opções e comprar." },
            { termo: "AARRR (Pirate Metrics)", definicao: "Framework de métricas de crescimento organizado em Aquisição, Ativação, Retenção, Receita e Indicação (Referral)." },
            { termo: "Flywheel", definicao: "Modelo que substitui o funil linear por um ciclo contínuo em que clientes satisfeitos alimentam a aquisição de novos clientes." },
          ],
          topicos: [
            { titulo: "O que diferencia marketing digital de marketing tradicional", descricao: "Mensurabilidade, segmentação granular e velocidade de iteração como diferenciais centrais do digital." },
            { titulo: "As etapas do funil: topo, meio e fundo", descricao: "Objetivos, formatos de conteúdo e métricas típicas de cada etapa." },
            { titulo: "O framework AARRR (Pirate Metrics)", descricao: "Como cada letra do AARRR mapeia uma etapa distinta do ciclo de vida do cliente." },
            { titulo: "O modelo de flywheel e a retenção como motor de crescimento", descricao: "Por que empresas maduras substituem o funil linear por um ciclo autossustentável." },
            { titulo: "Jornada do cliente e pontos de contato (touchpoints)", descricao: "Mapeamento dos momentos em que a marca interage com a pessoa antes, durante e depois da compra." },
            { titulo: "Métricas por etapa do funil", descricao: "Como escolher uma métrica de sucesso coerente com o objetivo de cada etapa." },
          ],
        },
        {
          titulo: "Persona, público-alvo e pesquisa de mercado",
          descricao:
            "Como sair de suposições sobre quem é o cliente e construir personas baseadas em pesquisa qualitativa e quantitativa real, incluindo segmentação de mercado e mapeamento de dores usando jobs-to-be-done.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue diferenciar público-alvo (segmento amplo) de persona (representação semificcional baseada em dados).",
            "Consegue conduzir uma entrevista de pesquisa qualitativa usando o framework jobs-to-be-done.",
            "Consegue construir uma persona a partir de dados reais de pesquisa, não de suposições da equipe.",
            "Consegue segmentar um mercado usando critérios demográficos, comportamentais e psicográficos.",
          ],
          preRequisitos: ["Fundamentos do marketing digital e o funil de vendas"],
          errosComuns: [
            "Criar uma persona só com dados demográficos, sem nenhuma dor, objetivo ou objeção real.",
            "Basear a persona inteiramente em opinião interna da equipe, sem nenhuma pesquisa com clientes reais.",
            "Confundir público-alvo com persona e tratar os dois termos como sinônimos intercambiáveis.",
            "Criar personas demais, tornando a segmentação inútil para orientar decisões de conteúdo e mídia.",
          ],
          criterioDominio:
            "A pessoa conduz pelo menos três entrevistas simuladas de jobs-to-be-done e produz uma persona documentada com dores, objetivos e objeções sustentadas por evidência coletada, não por suposição.",
          tiposExercicio: ["PRATICA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Persona", definicao: "Representação semificcional do cliente ideal, construída a partir de dados reais de comportamento e pesquisa." },
            { termo: "Jobs-to-be-done", definicao: "Framework que entende a compra como a contratação de um produto para resolver um 'trabalho' específico na vida do cliente." },
            { termo: "Segmentação psicográfica", definicao: "Divisão de mercado por valores, estilo de vida e atitudes, em vez de apenas idade ou renda." },
            { termo: "Mapa de empatia", definicao: "Ferramenta visual que organiza o que o cliente pensa, sente, vê, fala e faz em relação a um problema." },
          ],
          topicos: [
            { titulo: "Público-alvo vs. persona: diferenças e usos", descricao: "Quando um segmento amplo basta e quando uma persona detalhada é necessária." },
            { titulo: "Pesquisa qualitativa: entrevistas e jobs-to-be-done", descricao: "Como estruturar um roteiro de entrevista que revela motivação real de compra." },
            { titulo: "Pesquisa quantitativa: formulários e dados de mercado", descricao: "Uso de surveys e dados secundários para validar padrões observados na pesquisa qualitativa." },
            { titulo: "Construção de uma persona baseada em dados", descricao: "Estrutura de um documento de persona: dores, objetivos, objeções e canais preferidos." },
            { titulo: "Mapa de empatia e dores do cliente", descricao: "Como organizar visualmente o que o cliente pensa, sente e faz diante do problema." },
            { titulo: "Segmentação de mercado (demográfica, comportamental, psicográfica)", descricao: "Critérios complementares para dividir um mercado em grupos acionáveis." },
          ],
        },
        {
          titulo: "Posicionamento, proposta de valor e branding estratégico",
          descricao:
            "Como definir um lugar único e defensável na mente do cliente frente à concorrência, formalizando isso em uma proposta de valor clara e em decisões consistentes de marca (arquétipo, tom de voz, identidade visual).",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue construir um mapa de posicionamento comparando a marca a pelo menos três concorrentes diretos.",
            "Consegue escrever uma proposta de valor única (UVP) usando o Value Proposition Canvas.",
            "Consegue escolher um arquétipo de marca coerente com o posicionamento definido e justificar a escolha.",
            "Consegue analisar se um elemento de comunicação (peça, texto, campanha) é consistente com o tom de voz definido para a marca.",
          ],
          preRequisitos: ["Persona, público-alvo e pesquisa de mercado"],
          errosComuns: [
            "Definir uma proposta de valor genérica que qualquer concorrente do mercado também poderia reivindicar.",
            "Escolher um posicionamento sem antes mapear como os concorrentes diretos já se posicionam.",
            "Misturar múltiplos arquétipos de marca incompatíveis na mesma comunicação, gerando inconsistência.",
            "Confundir proposta de valor com slogan ou tagline, tratando um resumo de marketing como se fosse a estratégia inteira.",
          ],
          criterioDominio:
            "A pessoa produz um mapa de posicionamento com pelo menos três concorrentes, uma proposta de valor única redigida com o Value Proposition Canvas e um arquétipo de marca justificado pela análise anterior.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Posicionamento", definicao: "O lugar que uma marca ocupa na mente do público em relação aos concorrentes, com base em um atributo ou benefício central." },
            { termo: "Proposta de valor única (UVP)", definicao: "Declaração clara do benefício específico que um produto entrega e que o diferencia da concorrência." },
            { termo: "Value Proposition Canvas", definicao: "Ferramenta que conecta as dores e ganhos desejados do cliente aos aliviadores de dor e criadores de ganho do produto." },
            { termo: "Arquétipo de marca", definicao: "Personalidade simbólica atribuída a uma marca (ex.: o herói, o sábio, o rebelde) para guiar tom de voz e comunicação." },
          ],
          topicos: [
            { titulo: "Análise de concorrência e mapa de posicionamento", descricao: "Como plotar a marca e concorrentes em eixos de atributos relevantes para o cliente." },
            { titulo: "Proposta de valor única (UVP) e o Value Proposition Canvas", descricao: "Conectando dores e ganhos do cliente aos benefícios reais do produto." },
            { titulo: "Arquétipos de marca e tom de voz", descricao: "Como o arquétipo escolhido orienta vocabulário, ritmo e estilo de comunicação." },
            { titulo: "Identidade visual e consistência de marca", descricao: "Papel de logotipo, paleta de cores e tipografia na percepção de consistência." },
            { titulo: "Diferenciação por atributo, preço ou experiência", descricao: "Estratégias distintas de diferenciação e os riscos de competir só por preço." },
          ],
        },
        {
          titulo: "Planejamento de marketing e definição de metas e KPIs",
          descricao:
            "Como transformar estratégia em um plano executável: metas SMART e OKRs aplicados a marketing, escolha de uma North Star Metric, definição de KPIs por canal e alocação de orçamento entre canais (mix de mídia).",
          nivelCognitivo: "AVALIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue redigir uma meta de marketing no formato SMART e desdobrá-la em OKRs de time.",
            "Consegue diferenciar uma métrica de vaidade de uma métrica acionável para uma meta de negócio dada.",
            "Consegue definir uma North Star Metric coerente com o modelo de receita de um negócio.",
            "Consegue estruturar um plano de marketing com cronograma, orçamento e KPIs por canal.",
          ],
          preRequisitos: ["Posicionamento, proposta de valor e branding estratégico"],
          errosComuns: [
            "Definir metas vagas sem prazo, número-alvo ou forma de medição, tornando impossível avaliar sucesso.",
            "Reportar apenas métricas de vaidade (curtidas, seguidores) sem conectá-las a resultado de negócio.",
            "Alocar orçamento entre canais por intuição, sem revisar o desempenho histórico de cada um.",
            "Definir uma North Star Metric que não se conecta de fato à receita ou retenção do negócio.",
          ],
          criterioDominio:
            "A pessoa produz um plano de marketing completo para um trimestre fictício, com metas SMART, KPIs por canal, uma North Star Metric justificada e uma proposta de alocação de orçamento entre pelo menos três canais.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Meta SMART", definicao: "Meta específica, mensurável, atingível, relevante e com prazo definido." },
            { termo: "OKR", definicao: "Objective and Key Results: framework que conecta um objetivo qualitativo a resultados-chave quantitativos e mensuráveis." },
            { termo: "North Star Metric", definicao: "A métrica única que melhor captura o valor central entregue ao cliente e que mais se correlaciona com o crescimento do negócio." },
            { termo: "Métrica de vaidade", definicao: "Indicador que parece positivo mas não se conecta diretamente a receita, retenção ou outro resultado de negócio." },
            { termo: "Mix de mídia", definicao: "A combinação e alocação de orçamento entre diferentes canais de marketing (pago, orgânico, direto, indicação)." },
          ],
          topicos: [
            { titulo: "Metas SMART e OKRs aplicados a marketing", descricao: "Como desdobrar um objetivo estratégico em metas mensuráveis por time e canal." },
            { titulo: "North Star Metric e métricas de vaidade vs. métricas acionáveis", descricao: "Critérios para escolher uma métrica que realmente reflita valor entregue ao cliente." },
            { titulo: "Estrutura de um plano de marketing (5W2H, cronograma, orçamento)", descricao: "Os componentes mínimos de um plano executável e revisável." },
            { titulo: "Definição de KPIs por canal e por etapa de funil", descricao: "Como evitar usar o mesmo KPI genérico para canais com propósitos diferentes." },
            { titulo: "Orçamento de marketing e alocação entre canais (mix de mídia)", descricao: "Critérios para redistribuir orçamento com base em desempenho histórico." },
          ],
        },
      ],
    },
    {
      titulo: "SEO e marketing de conteúdo",
      descricao:
        "Como conquistar tráfego orgânico qualificado: da pesquisa de palavras-chave e otimização on-page à parte técnica que afeta rastreamento e indexação, além de uma estratégia de conteúdo editorial que sustenta autoridade de domínio no médio e longo prazo.",
      nivel: "INTERMEDIARIO",
      ordem: 1,
      modulos: [
        {
          titulo: "Fundamentos de SEO e pesquisa de palavras-chave",
          descricao:
            "Como os motores de busca rastreiam, indexam e ranqueiam páginas, os tipos de intenção de busca, e como conduzir uma pesquisa de palavras-chave que equilibre volume de busca, dificuldade de ranqueamento e relevância para a persona.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar as três etapas pelas quais um motor de busca processa uma página: rastreamento, indexação e ranqueamento.",
            "Consegue classificar uma busca por tipo de intenção: informacional, navegacional, transacional ou comercial investigativa.",
            "Consegue conduzir uma pesquisa de palavras-chave equilibrando volume de busca, dificuldade e relevância para a persona.",
            "Consegue diferenciar termos de cauda longa de termos de cabeça e justificar quando priorizar cada um.",
          ],
          preRequisitos: ["Planejamento de marketing e definição de metas e KPIs"],
          errosComuns: [
            "Escolher palavras-chave só pelo volume de busca, ignorando a intenção e a dificuldade de ranqueamento.",
            "Confundir tráfego orgânico com tráfego direto ou de mídia paga ao interpretar relatórios de origem.",
            "Ignorar termos de cauda longa por terem volume baixo individualmente, mesmo somando tráfego relevante em conjunto.",
            "Otimizar uma página para um termo com intenção incompatível com o conteúdo que a página realmente entrega.",
          ],
          criterioDominio:
            "A pessoa entrega uma lista de pelo menos quinze palavras-chave para um nicho dado, classificadas por intenção de busca, volume e dificuldade, com uma recomendação justificada de prioridade.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Rastreamento (crawling)", definicao: "Processo em que robôs de busca navegam pela web seguindo links para descobrir páginas." },
            { termo: "Indexação", definicao: "Processo de armazenar e organizar o conteúdo rastreado no banco de dados do motor de busca para exibição em resultados." },
            { termo: "Intenção de busca", definicao: "O objetivo real por trás de uma pesquisa: buscar informação, navegar a um site, comparar opções ou comprar." },
            { termo: "Cauda longa (long tail)", definicao: "Palavras-chave mais específicas e menos buscadas individualmente, mas com menor concorrência e maior taxa de conversão." },
            { termo: "Dificuldade de palavra-chave (keyword difficulty)", definicao: "Estimativa de quão difícil é ranquear organicamente para um termo, com base na força dos concorrentes já posicionados." },
          ],
          topicos: [
            { titulo: "Como funcionam os motores de busca (rastreamento, indexação, ranqueamento)", descricao: "As três etapas que determinam se e como uma página aparece nos resultados." },
            { titulo: "Tipos de intenção de busca", descricao: "Diferenciando buscas informacionais, navegacionais, transacionais e comerciais investigativas." },
            { titulo: "Pesquisa de palavras-chave e volume de busca", descricao: "Como interpretar volume mensal de busca e sazonalidade de um termo." },
            { titulo: "Cauda longa (long tail) vs. termos de cabeça (head terms)", descricao: "Trade-offs entre volume alto e concorrência alta versus volume baixo e conversão alta." },
            { titulo: "Análise de dificuldade de palavra-chave", descricao: "Como estimar a viabilidade de ranquear para um termo frente aos concorrentes já posicionados." },
            { titulo: "Ferramentas de pesquisa de palavras-chave", descricao: "Uso prático de ferramentas de sugestão e análise de termos de busca." },
          ],
        },
        {
          titulo: "SEO on-page e arquitetura de conteúdo",
          descricao:
            "Como otimizar elementos dentro da própria página para relevância e ranqueamento: tags de título e meta description, hierarquia de headings, estrutura de URLs, link building interno e dados estruturados.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue escrever uma title tag e meta description otimizadas para uma palavra-chave e atrativas para clique.",
            "Consegue estruturar headings (H1 a H6) de uma página seguindo hierarquia semântica correta.",
            "Consegue implementar uma estrutura de link building interno que reforce as páginas mais importantes de um site.",
            "Consegue justificar quando usar dados estruturados (schema markup) para conquistar rich snippets.",
          ],
          preRequisitos: ["Fundamentos de SEO e pesquisa de palavras-chave"],
          errosComuns: [
            "Repetir a palavra-chave de forma forçada (keyword stuffing) em vez de escrever para leitura natural.",
            "Usar múltiplas tags H1 na mesma página ou pular níveis de heading sem critério.",
            "Deixar todas as páginas do site com o mesmo peso de link interno, sem reforçar as páginas prioritárias.",
            "Esquecer o atributo alt de imagens, perdendo oportunidade de ranqueamento em busca de imagens e acessibilidade.",
          ],
          criterioDominio:
            "A pessoa otimiza uma página existente aplicando title tag, meta description, hierarquia de headings, estrutura de URL e pelo menos três links internos relevantes, justificando cada decisão.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Title tag", definicao: "Elemento HTML que define o título de uma página exibido nos resultados de busca e na aba do navegador." },
            { termo: "Meta description", definicao: "Resumo da página exibido abaixo do título nos resultados de busca, usado para atrair clique." },
            { termo: "Link building interno", definicao: "Prática de criar links entre páginas do próprio site para distribuir relevância e ajudar rastreamento." },
            { termo: "Schema markup", definicao: "Vocabulário de dados estruturados que ajuda motores de busca a entender o conteúdo de uma página e exibir rich snippets." },
            { termo: "Rich snippet", definicao: "Resultado de busca enriquecido com informações extras (estrelas, preço, FAQ) geradas a partir de dados estruturados." },
          ],
          topicos: [
            { titulo: "Otimização de title tag e meta description", descricao: "Como equilibrar palavra-chave, clareza e taxa de clique esperada." },
            { titulo: "Hierarquia de headings (H1 a H6) e estrutura semântica", descricao: "Como organizar o conteúdo de forma legível para pessoas e para motores de busca." },
            { titulo: "Otimização de URLs e uso de palavras-chave no conteúdo", descricao: "Boas práticas de URL amigável e densidade natural de palavra-chave." },
            { titulo: "Link building interno e arquitetura de silo", descricao: "Como agrupar conteúdo relacionado para reforçar autoridade temática." },
            { titulo: "Dados estruturados (schema markup) e rich snippets", descricao: "Implementação de marcação que habilita resultados enriquecidos." },
            { titulo: "Otimização de imagens (alt text, compressão)", descricao: "Impacto de imagens bem otimizadas em performance e em busca de imagens." },
          ],
        },
        {
          titulo: "SEO técnico e performance de site",
          descricao:
            "Os fatores técnicos que determinam se um site é rastreável, indexável e rápido o suficiente para competir: Core Web Vitals, robots.txt, sitemap, canonicalização, conteúdo duplicado e indexação mobile-first.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue interpretar os três Core Web Vitals e relacionar cada um a uma causa técnica provável.",
            "Consegue configurar um arquivo robots.txt e um sitemap.xml coerentes com a estrutura de um site.",
            "Consegue diagnosticar um problema de conteúdo duplicado e propor o uso correto de tag canonical.",
            "Consegue conduzir uma auditoria técnica básica de SEO usando ferramentas como Search Console.",
          ],
          preRequisitos: ["SEO on-page e arquitetura de conteúdo"],
          errosComuns: [
            "Bloquear no robots.txt páginas que deveriam ser indexadas, removendo-as sem querer dos resultados de busca.",
            "Ignorar Core Web Vitals ruins achando que só afetam a experiência do usuário e não o ranqueamento.",
            "Não usar tag canonical em páginas com conteúdo duplicado ou muito similar, diluindo a relevância entre elas.",
            "Fazer uma migração de site sem mapear redirecionamentos 301, perdendo ranqueamento acumulado.",
          ],
          criterioDominio:
            "A pessoa realiza uma auditoria técnica de um site dado, identificando pelo menos três problemas reais (Core Web Vitals, indexação ou conteúdo duplicado) e propondo a correção técnica para cada um.",
          tiposExercicio: ["PRATICA", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Core Web Vitals", definicao: "Conjunto de métricas do Google que avalia velocidade de carregamento, interatividade e estabilidade visual de uma página." },
            { termo: "Crawl budget", definicao: "Quantidade de páginas que um motor de busca está disposto a rastrear em um site dentro de um período." },
            { termo: "Tag canonical", definicao: "Marcação HTML que indica qual versão de uma página duplicada ou similar deve ser considerada a principal para indexação." },
            { termo: "Mobile-first indexing", definicao: "Prática do Google de usar a versão mobile de uma página como referência principal para rastreamento e ranqueamento." },
          ],
          topicos: [
            { titulo: "Core Web Vitals e experiência de página", descricao: "O que cada métrica mede e quais mudanças técnicas costumam melhorá-la." },
            { titulo: "Rastreabilidade: robots.txt, sitemap.xml e crawl budget", descricao: "Como orientar o que os robôs de busca devem e não devem rastrear." },
            { titulo: "Indexação: tags noindex, canonical e conteúdo duplicado", descricao: "Ferramentas para controlar quais páginas entram no índice de busca." },
            { titulo: "SEO para mobile e mobile-first indexing", descricao: "Implicações de o Google priorizar a versão mobile do site." },
            { titulo: "Migração de site sem perda de ranqueamento", descricao: "Cuidados com redirecionamentos e mapeamento de URLs em uma migração." },
            { titulo: "Auditoria técnica de SEO com ferramentas", descricao: "Uso de Search Console e crawlers de site para encontrar problemas técnicos." },
          ],
        },
        {
          titulo: "Marketing de conteúdo e estratégia editorial",
          descricao:
            "Como planejar e produzir conteúdo que atrai, educa e converte ao longo do funil: calendário editorial, conteúdo pilar e clusters de tópicos, link building externo e reaproveitamento de conteúdo entre canais.",
          nivelCognitivo: "CRIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue planejar um calendário editorial alinhado às etapas do funil e às palavras-chave prioritárias.",
            "Consegue estruturar um conteúdo pilar com clusters de tópicos relacionados que se interligam.",
            "Consegue propor uma estratégia de link building externo baseada em valor real para outros sites.",
            "Consegue reaproveitar um conteúdo original em pelo menos três formatos diferentes para outros canais.",
          ],
          preRequisitos: ["SEO on-page e arquitetura de conteúdo"],
          errosComuns: [
            "Produzir conteúdo sem calendário nem linha editorial, gerando publicações desconexas entre si.",
            "Focar só em volume de conteúdo, sem medir tempo na página, scroll depth ou taxa de conversão.",
            "Buscar backlinks de baixa qualidade ou pagos que violam diretrizes dos motores de busca.",
            "Criar conteúdo pilar sem nenhum cluster de tópicos associado, desperdiçando o potencial de autoridade temática.",
          ],
          criterioDominio:
            "A pessoa entrega um calendário editorial de um mês com um conteúdo pilar e pelo menos quatro conteúdos de cluster associados, cada um mapeado a uma etapa do funil e a uma palavra-chave.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Conteúdo pilar", definicao: "Conteúdo abrangente sobre um tema central, ao redor do qual se organizam conteúdos mais específicos relacionados." },
            { termo: "Topic cluster", definicao: "Conjunto de conteúdos específicos interligados a um conteúdo pilar, reforçando autoridade temática para os motores de busca." },
            { termo: "Backlink", definicao: "Link de outro site apontando para uma página do seu domínio, usado como sinal de autoridade e confiança." },
            { termo: "Repurposing (reaproveitamento de conteúdo)", definicao: "Adaptação de um mesmo conteúdo original para diferentes formatos e canais, maximizando o retorno da produção." },
          ],
          topicos: [
            { titulo: "Funil de conteúdo e formatos por etapa da jornada", descricao: "Quais formatos de conteúdo funcionam melhor em cada etapa do funil." },
            { titulo: "Calendário editorial e linha editorial consistente", descricao: "Como planejar publicações sem perder consistência de tema e tom." },
            { titulo: "Link building externo (backlinks) e autoridade de domínio", descricao: "Estratégias éticas para conquistar links de outros sites relevantes." },
            { titulo: "Conteúdo pilar e clusters de tópicos", descricao: "Como estruturar conteúdo para reforçar autoridade temática de um assunto." },
            { titulo: "Reaproveitamento de conteúdo entre canais", descricao: "Transformando um mesmo conteúdo em formatos diferentes para múltiplos canais." },
            { titulo: "Métricas de desempenho de conteúdo", descricao: "Como avaliar sucesso além de pageviews: tempo na página, scroll depth e conversão." },
          ],
        },
      ],
    },
    {
      titulo: "Mídia paga e aquisição",
      descricao:
        "Como planejar, executar e otimizar campanhas pagas nas duas maiores plataformas de mídia (Google Ads e Meta Ads), entendendo o mecanismo do leilão de anúncios, os principais modelos de cobrança e como medir e atribuir corretamente o resultado de cada campanha.",
      nivel: "AVANCADO",
      ordem: 2,
      modulos: [
        {
          titulo: "Fundamentos de mídia paga e leilão de anúncios",
          descricao:
            "Os conceitos que atravessam qualquer plataforma de mídia paga: modelos de cobrança (CPC, CPM, CPA, CPV), como funciona o leilão de anúncios e o índice de qualidade, e a estrutura hierárquica de conta usada por praticamente todas as plataformas.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue explicar a diferença entre os modelos de cobrança CPC, CPM, CPA e CPV e quando cada um faz sentido.",
            "Consegue explicar como o índice de qualidade influencia o custo e a posição de um anúncio no leilão.",
            "Consegue organizar uma estrutura de conta em campanha, grupo de anúncios e anúncio de forma coerente com o objetivo.",
            "Consegue planejar um teste A/B de criativos e copy respeitando uma única variável de teste por vez.",
          ],
          preRequisitos: ["Marketing de conteúdo e estratégia editorial"],
          errosComuns: [
            "Escolher o modelo de cobrança errado para o objetivo da campanha, como pagar por CPM em uma campanha de conversão.",
            "Ignorar o índice de qualidade e tentar competir só aumentando o lance no leilão.",
            "Misturar públicos e objetivos muito diferentes no mesmo grupo de anúncios, prejudicando a otimização automática.",
            "Testar múltiplas variáveis ao mesmo tempo em um teste A/B, tornando impossível saber o que causou a diferença.",
          ],
          criterioDominio:
            "A pessoa explica, para um cenário de negócio dado, qual modelo de cobrança e qual estrutura de conta seriam mais adequados, e desenha um teste A/B de criativo com uma única variável controlada.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "CPC (custo por clique)", definicao: "Modelo de cobrança em que o anunciante paga por cada clique recebido no anúncio." },
            { termo: "CPM (custo por mil impressões)", definicao: "Modelo de cobrança em que o anunciante paga por cada mil vezes que o anúncio é exibido." },
            { termo: "Índice de qualidade", definicao: "Nota que a plataforma atribui a um anúncio com base em relevância e taxa de cliques esperada, influenciando custo e posição." },
            { termo: "Leilão de anúncios", definicao: "Mecanismo automático que decide quais anúncios são exibidos e em qual posição, combinando lance e qualidade." },
          ],
          topicos: [
            { titulo: "Modelos de cobrança: CPC, CPM, CPA e CPV", descricao: "Quando cada modelo de cobrança é mais adequado ao objetivo da campanha." },
            { titulo: "Como funciona o leilão de anúncios e o índice de qualidade", descricao: "A combinação de lance e qualidade que decide quem ganha o leilão." },
            { titulo: "Segmentação de audiência em mídia paga", descricao: "Critérios de segmentação disponíveis e como combiná-los sem restringir demais o público." },
            { titulo: "Estrutura de conta: campanha, grupo de anúncios e anúncio", descricao: "Como organizar a hierarquia de conta para facilitar otimização e leitura de resultado." },
            { titulo: "Teste A/B de criativos e copy de anúncios", descricao: "Como isolar uma única variável de teste para obter um resultado interpretável." },
          ],
        },
        {
          titulo: "Google Ads: rede de pesquisa, Display e Shopping",
          descricao:
            "Execução prática de campanhas no Google Ads: tipos de correspondência de palavra-chave na Rede de Pesquisa, palavras-chave negativas, remarketing na Rede de Display, campanhas de Shopping com feed de produtos e estratégias de lance automatizado.",
          nivelCognitivo: "APLICAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue configurar uma campanha de Rede de Pesquisa escolhendo o tipo de correspondência de palavra-chave adequado.",
            "Consegue construir uma lista de palavras-chave negativas para reduzir desperdício de orçamento.",
            "Consegue configurar uma campanha de remarketing na Rede de Display a partir de uma lista de audiência.",
            "Consegue avaliar quando uma estratégia de lance automatizado (Smart Bidding) é preferível a lance manual.",
          ],
          preRequisitos: ["Fundamentos de mídia paga e leilão de anúncios"],
          errosComuns: [
            "Usar apenas correspondência ampla sem lista de palavras-chave negativas, gerando cliques irrelevantes.",
            "Ativar Smart Bidding antes de a campanha ter dados de conversão suficientes para o algoritmo aprender.",
            "Deixar o feed de produtos do Google Shopping desatualizado, causando reprovação ou anúncios de produtos indisponíveis.",
            "Misturar campanhas de Pesquisa e de Display no mesmo orçamento sem entender que competem por verba entre si.",
          ],
          criterioDominio:
            "A pessoa estrutura uma campanha completa de Rede de Pesquisa com grupos de anúncios segmentados por tema, lista de palavras-chave negativas e uma justificativa de estratégia de lance escolhida.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Correspondência de palavra-chave", definicao: "Configuração que define quão exatamente a busca do usuário precisa coincidir com a palavra-chave cadastrada (ampla, de frase ou exata)." },
            { termo: "Palavra-chave negativa", definicao: "Termo que impede que o anúncio seja exibido para buscas que o contenham, reduzindo cliques irrelevantes." },
            { termo: "Remarketing", definicao: "Prática de exibir anúncios para pessoas que já interagiram com o site ou aplicativo do anunciante." },
            { termo: "Smart Bidding", definicao: "Conjunto de estratégias de lance automatizado por machine learning que otimiza lances em tempo real conforme o objetivo definido." },
            { termo: "Feed de produtos", definicao: "Arquivo estruturado com dados de produtos (título, preço, imagem) usado para alimentar campanhas de Shopping." },
          ],
          topicos: [
            { titulo: "Estrutura de campanhas de Pesquisa e tipos de correspondência", descricao: "Diferenças entre correspondência ampla, de frase e exata na prática." },
            { titulo: "Palavras-chave negativas e refinamento de segmentação", descricao: "Como identificar e bloquear termos que geram cliques sem intenção real." },
            { titulo: "Rede de Display e remarketing", descricao: "Uso de banners e listas de audiência para reimpactar visitantes anteriores." },
            { titulo: "Google Shopping e feed de produtos", descricao: "Como estruturar um feed de produtos válido para campanhas de Shopping." },
            { titulo: "Estratégias de lance automatizado (Smart Bidding)", descricao: "Quando usar CPA alvo, ROAS alvo ou maximizar conversões." },
            { titulo: "Extensões de anúncio e índice de qualidade", descricao: "Como extensões de anúncio impactam taxa de clique e índice de qualidade." },
          ],
        },
        {
          titulo: "Meta Ads: campanhas no Facebook e Instagram",
          descricao:
            "Execução prática de campanhas no Gerenciador de Anúncios da Meta: estrutura de campanha, objetivos de otimização por evento de conversão, tipos de público (personalizado, semelhante, por interesse), o Pixel e a API de Conversões.",
          nivelCognitivo: "APLICAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue estruturar uma campanha no Gerenciador de Anúncios escolhendo o objetivo de otimização correto.",
            "Consegue criar um público personalizado e um público semelhante (lookalike) a partir de uma base de clientes.",
            "Consegue explicar a diferença entre o Pixel do Meta e a API de Conversões e quando usar cada um.",
            "Consegue diagnosticar fadiga de criativo a partir da frequência de exibição de uma campanha.",
          ],
          preRequisitos: ["Fundamentos de mídia paga e leilão de anúncios"],
          errosComuns: [
            "Escolher o objetivo de campanha (ex.: tráfego) desalinhado com a meta real de negócio (ex.: vendas).",
            "Criar públicos semelhantes a partir de uma base de origem pequena demais para o algoritmo generalizar bem.",
            "Não implementar o Pixel corretamente, perdendo dados de conversão necessários para otimização.",
            "Ignorar sinais de fadiga de criativo (queda de CTR, aumento de frequência) e manter o mesmo anúncio rodando.",
          ],
          criterioDominio:
            "A pessoa estrutura uma campanha completa com objetivo de conversão, um público personalizado e um lookalike derivado dele, e identifica corretamente um sinal de fadiga de criativo em um relatório dado.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Público personalizado", definicao: "Audiência criada a partir de dados próprios do anunciante, como lista de clientes ou visitantes do site." },
            { termo: "Público semelhante (lookalike)", definicao: "Audiência gerada pela plataforma a partir de pessoas com características parecidas às de um público de origem." },
            { termo: "Pixel do Meta", definicao: "Trecho de código instalado no site que registra ações de visitantes para otimização e mensuração de campanhas." },
            { termo: "API de Conversões", definicao: "Método de envio de dados de conversão diretamente do servidor do anunciante para a Meta, reduzindo dependência de cookies do navegador." },
            { termo: "Fadiga de criativo", definicao: "Queda de desempenho de um anúncio causada pela audiência já ter visto o mesmo criativo repetidas vezes." },
          ],
          topicos: [
            { titulo: "Estrutura de campanha, conjunto de anúncios e anúncio", descricao: "Hierarquia de conta no Gerenciador de Anúncios e onde cada configuração se aplica." },
            { titulo: "Objetivos de campanha e otimização por evento de conversão", descricao: "Como escolher o objetivo que alinha o algoritmo ao resultado de negócio desejado." },
            { titulo: "Públicos personalizados, semelhantes e por interesse", descricao: "Como combinar diferentes tipos de segmentação de audiência." },
            { titulo: "Pixel do Meta e API de Conversões", descricao: "Como garantir mensuração confiável de conversões mesmo com bloqueio de cookies." },
            { titulo: "Formatos de anúncio (Reels, Stories, carrossel, coleção)", descricao: "Quando cada formato de anúncio funciona melhor conforme o objetivo." },
            { titulo: "Fadiga de criativo e frequência de exibição", descricao: "Como identificar e responder à queda de desempenho por repetição excessiva." },
          ],
        },
        {
          titulo: "Métricas de campanha, otimização e atribuição",
          descricao:
            "Como avaliar e otimizar o desempenho de campanhas pagas de forma orientada a dados: métricas essenciais (CTR, CPA, ROAS), modelos de atribuição, diagnóstico de campanhas com baixo desempenho e comunicação de resultados.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue calcular e interpretar CTR, CPC, CPA e ROAS a partir de dados brutos de uma campanha.",
            "Consegue comparar os resultados que um mesmo conjunto de conversões produziria sob modelos de atribuição diferentes.",
            "Consegue diagnosticar a causa provável do baixo desempenho de uma campanha a partir de suas métricas.",
            "Consegue montar um relatório de performance que conecta métricas de mídia a resultado de negócio.",
          ],
          preRequisitos: [
            "Google Ads: rede de pesquisa, Display e Shopping",
            "Meta Ads: campanhas no Facebook e Instagram",
          ],
          errosComuns: [
            "Otimizar uma campanha só por CTR, ignorando se os cliques de fato geram conversão.",
            "Comparar o desempenho de canais diferentes usando modelos de atribuição diferentes para cada um.",
            "Pausar uma campanha por baixo volume de conversões sem checar se o problema está no orçamento, no público ou no criativo.",
            "Apresentar apenas métricas de mídia em um relatório, sem conectá-las a receita ou custo de aquisição.",
          ],
          criterioDominio:
            "A pessoa analisa um conjunto de dados de campanha dado, calcula as métricas essenciais, aplica pelo menos dois modelos de atribuição diferentes e produz um diagnóstico com recomendação de otimização.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "ROAS (retorno sobre investimento em anúncios)", definicao: "Métrica que mede a receita gerada para cada unidade monetária investida em mídia paga." },
            { termo: "CPA (custo por aquisição)", definicao: "Valor médio gasto em mídia para conquistar uma conversão (venda, cadastro, lead)." },
            { termo: "Modelo de atribuição", definicao: "Regra usada para distribuir o crédito de uma conversão entre os diferentes pontos de contato que a antecederam." },
            { termo: "Atribuição de último clique", definicao: "Modelo que atribui todo o crédito de uma conversão ao último canal ou anúncio clicado antes dela." },
            { termo: "Budget pacing", definicao: "Distribuição do orçamento de uma campanha ao longo do tempo para evitar gasto excessivo no início do período." },
          ],
          topicos: [
            { titulo: "Métricas essenciais: CTR, CPC, CPA, ROAS e taxa de conversão", descricao: "Como calcular e interpretar cada métrica em conjunto, não isoladamente." },
            { titulo: "Modelos de atribuição (último clique, linear, baseado em dados)", descricao: "Como a escolha do modelo muda a percepção de qual canal 'merece' o crédito." },
            { titulo: "Otimização de campanha com base em dados", descricao: "Ajustes de budget pacing e de lance a partir de sinais de desempenho." },
            { titulo: "Testes A/B em campanhas pagas", descricao: "Como estruturar testes válidos em campanhas ativas sem contaminar os dados." },
            { titulo: "Diagnóstico de campanhas com baixo desempenho", descricao: "Um roteiro para isolar se o problema está em público, criativo, oferta ou orçamento." },
            { titulo: "Relatórios de performance e apresentação de resultados", descricao: "Como conectar métricas de mídia a indicadores de negócio para stakeholders." },
          ],
        },
      ],
    },
    {
      titulo: "Redes sociais, branding e analytics",
      descricao:
        "Como sustentar presença orgânica em redes sociais e a percepção de marca no longo prazo, complementando com e-mail marketing e automação para nutrir relacionamento, e como medir tudo isso de forma integrada com web analytics e uma mentalidade de growth.",
      nivel: "ESPECIALIZACAO",
      ordem: 3,
      modulos: [
        {
          titulo: "Estratégia de redes sociais e gestão de comunidade",
          descricao:
            "Como escolher plataformas por objetivo e perfil de audiência, planejar um calendário de conteúdo, entender como algoritmos de distribuição orgânica funcionam, e gerenciar comunidade e crises em redes sociais.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue escolher a plataforma de rede social mais adequada para um objetivo e perfil de audiência dados.",
            "Consegue planejar um calendário de conteúdo com cadência de publicação coerente com cada plataforma.",
            "Consegue explicar como um algoritmo de distribuição orgânica prioriza conteúdo e ajustar a estratégia a isso.",
            "Consegue estruturar uma resposta de gestão de crise a um comentário negativo recorrente numa rede social.",
          ],
          preRequisitos: ["Métricas de campanha, otimização e atribuição"],
          errosComuns: [
            "Publicar o mesmo conteúdo, no mesmo formato, em todas as plataformas sem adaptar ao comportamento de cada uma.",
            "Ignorar sinais de social listening que indicariam uma crise de reputação começando.",
            "Medir sucesso só por alcance, sem olhar taxa de engajamento relativa ao tamanho da audiência.",
            "Responder a uma crise publicamente de forma defensiva em vez de reconhecer o problema e levar a conversa para um canal direto.",
          ],
          criterioDominio:
            "A pessoa planeja um calendário de conteúdo de duas semanas para duas plataformas diferentes, com cadência e formato adaptados a cada uma, e redige um plano de resposta para um cenário de crise dado.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Social listening", definicao: "Monitoramento de menções à marca e ao setor em redes sociais para identificar oportunidades e riscos." },
            { termo: "Algoritmo de distribuição orgânica", definicao: "Sistema que decide para quais pessoas e em qual ordem um conteúdo orgânico é exibido no feed." },
            { termo: "Taxa de engajamento", definicao: "Proporção entre interações (curtidas, comentários, compartilhamentos) e o alcance ou número de seguidores." },
            { termo: "Gestão de crise", definicao: "Conjunto de ações planejadas para responder a uma situação que ameaça a reputação da marca em público." },
          ],
          topicos: [
            { titulo: "Escolha de plataforma por objetivo e por perfil de audiência", descricao: "Critérios para decidir onde investir esforço de presença orgânica." },
            { titulo: "Calendário de conteúdo para redes sociais e cadência de publicação", descricao: "Como equilibrar consistência de publicação com qualidade de conteúdo." },
            { titulo: "Algoritmos de distribuição orgânica em redes sociais", descricao: "Sinais que costumam favorecer ou prejudicar o alcance orgânico de um post." },
            { titulo: "Gestão de comunidade e social listening", descricao: "Como monitorar e responder a menções à marca de forma proativa." },
            { titulo: "Métricas de engajamento (alcance, engajamento, compartilhamentos)", descricao: "Como interpretar métricas orgânicas além do número absoluto de seguidores." },
            { titulo: "Gestão de crise em redes sociais", descricao: "Um roteiro de resposta para conter e responder a uma crise de reputação pública." },
          ],
        },
        {
          titulo: "Branding digital e marketing de influência",
          descricao:
            "Como manter consistência de marca (brand equity) em múltiplos canais e como planejar, executar e medir campanhas de marketing de influência, da seleção de criadores ao brief e à mensuração de retorno.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue avaliar se a comunicação de uma marca está consistente entre diferentes canais e pontos de contato.",
            "Consegue selecionar criadores de conteúdo adequados a uma campanha com base em audiência e alinhamento de valores.",
            "Consegue redigir um brief de campanha de influência com diretrizes de marca claras para o parceiro.",
            "Consegue avaliar o retorno de uma campanha de influência usando métricas além de alcance bruto.",
          ],
          preRequisitos: ["Estratégia de redes sociais e gestão de comunidade"],
          errosComuns: [
            "Escolher um influenciador só pelo número de seguidores, sem avaliar afinidade real com a marca ou taxa de engajamento.",
            "Não fornecer um brief claro, deixando o criador de conteúdo produzir algo fora do posicionamento da marca.",
            "Medir retorno de campanha de influência apenas por alcance, sem considerar brand lift ou conversão.",
            "Deixar inconsistências de tom de voz entre a comunicação própria da marca e o conteúdo publicado por parceiros.",
          ],
          criterioDominio:
            "A pessoa redige um brief completo de campanha de influência com diretrizes de marca, critérios de seleção de criador e um plano de mensuração de retorno que vai além de alcance.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Brand equity", definicao: "O valor agregado que uma marca tem na percepção do público, além do produto físico ou serviço em si." },
            { termo: "Microinfluenciador", definicao: "Criador de conteúdo com audiência menor, mas geralmente com taxa de engajamento e afinidade mais altas." },
            { termo: "Brand lift", definicao: "Aumento mensurável em métricas de percepção de marca (lembrança, consideração) atribuível a uma campanha." },
            { termo: "EMV (Earned Media Value)", definicao: "Estimativa do valor monetário equivalente que uma exposição de mídia espontânea teria custado se fosse paga." },
          ],
          topicos: [
            { titulo: "Brand equity e consistência de marca multicanal", descricao: "Como avaliar se a percepção de marca se mantém coerente entre canais." },
            { titulo: "Seleção de criadores de conteúdo e microinfluenciadores", descricao: "Critérios de afinidade, audiência e taxa de engajamento na escolha de parceiros." },
            { titulo: "Modelos de parceria e remuneração com influenciadores", descricao: "Formatos comuns de contrato e remuneração em campanhas de influência." },
            { titulo: "Brief de campanha e diretrizes de marca para parceiros", descricao: "O que um brief precisa conter para preservar consistência de marca." },
            { titulo: "Mensuração de retorno em campanhas de influência", descricao: "Métricas de brand lift e EMV como complemento ao alcance bruto." },
          ],
        },
        {
          titulo: "E-mail marketing e automação de marketing",
          descricao:
            "Como construir e nutrir uma base de contatos por e-mail: captura de leads, segmentação, fluxos de automação (boas-vindas, nutrição, recuperação de carrinho), métricas de e-mail e qualificação de leads.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue planejar um lead magnet coerente com uma etapa específica do funil.",
            "Consegue desenhar um fluxo de automação de nutrição com pelo menos três e-mails sequenciais.",
            "Consegue interpretar taxa de abertura, taxa de cliques e taxa de descadastro para diagnosticar um fluxo de e-mail.",
            "Consegue definir critérios de lead scoring que diferenciam um MQL de um SQL.",
          ],
          preRequisitos: ["Marketing de conteúdo e estratégia editorial"],
          errosComuns: [
            "Enviar o mesmo e-mail para toda a base sem nenhuma segmentação por interesse ou estágio no funil.",
            "Ignorar métricas de deliverability, prejudicando a reputação do domínio de envio e a entrega de futuros e-mails.",
            "Criar um fluxo de automação sem nenhuma condição de saída, continuando a enviar e-mails após a pessoa já converter.",
            "Confundir MQL com SQL, passando leads não qualificados diretamente para o time comercial.",
          ],
          criterioDominio:
            "A pessoa desenha um fluxo de automação completo (captura, boas-vindas, nutrição e qualificação) com pelo menos quatro e-mails, critérios de segmentação e critérios de lead scoring definidos.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Lead magnet", definicao: "Material ou oferta de valor entregue em troca do contato de uma pessoa, usado para capturar leads." },
            { termo: "Lead scoring", definicao: "Sistema de pontuação que classifica leads pela probabilidade de conversão, com base em comportamento e dados de perfil." },
            { termo: "MQL (Marketing Qualified Lead)", definicao: "Lead que demonstrou interesse suficiente pelo conteúdo de marketing para ser considerado promissor, mas ainda não pronto para venda." },
            { termo: "SQL (Sales Qualified Lead)", definicao: "Lead avaliado e aprovado pelo time comercial como pronto para receber abordagem de vendas." },
            { termo: "Deliverability", definicao: "Capacidade de um e-mail chegar efetivamente à caixa de entrada do destinatário, sem cair em spam." },
          ],
          topicos: [
            { titulo: "Construção de lista e captura de leads (lead magnets)", descricao: "Como oferecer valor real em troca do contato de uma pessoa." },
            { titulo: "Segmentação de base e personalização de mensagens", descricao: "Critérios para dividir a base e enviar mensagens relevantes a cada segmento." },
            { titulo: "Fluxos de automação (nutrição, boas-vindas, recuperação de carrinho)", descricao: "Estrutura típica de sequências automatizadas por objetivo." },
            { titulo: "Métricas de e-mail: taxa de abertura, cliques e descadastro", descricao: "Como interpretar essas métricas para diagnosticar a saúde de um fluxo." },
            { titulo: "Deliverability e reputação de domínio de envio", descricao: "Fatores técnicos e de comportamento que afetam a entrega de e-mails." },
            { titulo: "Lead scoring e qualificação de leads (MQL, SQL)", descricao: "Como transformar comportamento em pontuação e critério de passagem para vendas." },
          ],
        },
        {
          titulo: "Web analytics, mensuração e growth marketing",
          descricao:
            "Como medir de ponta a ponta o desempenho de marketing digital: configuração de metas e eventos em ferramentas de analytics, rastreamento entre canais com UTM, dashboards executivos, experimentação de growth e mensuração num cenário de privacidade mais restritiva.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "ESPECIALISTA",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue configurar metas e eventos de conversão em uma ferramenta de web analytics para um objetivo de negócio dado.",
            "Consegue construir parâmetros UTM consistentes para rastrear campanhas entre múltiplos canais.",
            "Consegue montar um dashboard executivo que traduz métricas de canal em indicadores de negócio.",
            "Consegue avaliar o impacto da restrição de cookies de terceiros na mensuração de campanhas e propor uma alternativa.",
          ],
          preRequisitos: [
            "Métricas de campanha, otimização e atribuição",
            "E-mail marketing e automação de marketing",
          ],
          errosComuns: [
            "Não padronizar parâmetros UTM entre times, quebrando a comparabilidade dos relatórios de canal.",
            "Configurar eventos de conversão que não refletem uma ação de negócio real (ex.: contar todo clique como conversão).",
            "Construir dashboards com dezenas de métricas sem hierarquia, dificultando a leitura executiva.",
            "Ignorar o impacto da descontinuação de cookies de terceiros na precisão dos dados de atribuição entre canais.",
          ],
          criterioDominio:
            "A pessoa configura metas e eventos para um funil de conversão dado, define uma convenção de UTM para múltiplos canais e monta um dashboard executivo com no máximo cinco métricas hierarquizadas por relevância de negócio.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "UTM (Urchin Tracking Module)", definicao: "Conjunto de parâmetros adicionados a uma URL para identificar a origem, meio e campanha do tráfego em ferramentas de analytics." },
            { termo: "Evento de conversão", definicao: "Ação específica registrada por uma ferramenta de analytics como indicador de valor, como uma compra ou um cadastro." },
            { termo: "Dashboard executivo", definicao: "Painel que resume métricas de marketing em um formato voltado a decisões estratégicas, não a detalhamento operacional." },
            { termo: "Cookies de terceiros", definicao: "Arquivos usados para rastrear comportamento de navegação entre sites diferentes do que a pessoa está visitando, cada vez mais restritos por navegadores e regulação." },
            { termo: "Growth marketing", definicao: "Abordagem que usa experimentação rápida e dados para encontrar alavancas de crescimento em todo o funil, não só em aquisição." },
          ],
          topicos: [
            { titulo: "Configuração de metas e eventos em ferramentas de analytics", descricao: "Como transformar uma ação de negócio real em um evento mensurável." },
            { titulo: "UTM parameters e rastreamento de campanhas entre canais", descricao: "Como padronizar parâmetros para manter relatórios comparáveis entre times." },
            { titulo: "Dashboards e relatórios executivos de marketing", descricao: "Princípios de hierarquia e clareza para comunicação de dados a stakeholders." },
            { titulo: "Experimentação e testes A/B em growth marketing", descricao: "Como estruturar um ciclo de experimentação contínuo ao longo do funil." },
            { titulo: "Modelo de crescimento (AARRR aplicado a growth)", descricao: "Como usar o framework AARRR para priorizar onde investir esforço de growth." },
            { titulo: "Privacidade de dados, cookies e mensuração pós-cookies de terceiros", descricao: "Alternativas de mensuração num cenário de restrição crescente a rastreamento entre sites." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Um plano de marketing completo para um negócio fictício, com persona, posicionamento, metas SMART e KPIs por canal (fundamentos e estratégia).",
    "Uma auditoria de SEO on-page e técnica de um site real ou fictício, com lista priorizada de correções (SEO e conteúdo).",
    "Um calendário editorial de um mês com conteúdo pilar e clusters de tópicos associados a palavras-chave pesquisadas (marketing de conteúdo).",
    "Uma campanha simulada de Google Ads e outra de Meta Ads para o mesmo objetivo de negócio, comparando estrutura e métricas esperadas (mídia paga).",
    "Um relatório de performance de campanha com cálculo de CTR, CPA e ROAS e recomendação de otimização baseada em diagnóstico (mídia paga).",
    "Um fluxo de automação de e-mail marketing completo, da captura de lead à qualificação em MQL/SQL (e-mail marketing).",
    "Um dashboard executivo de marketing integrando dados de redes sociais, mídia paga e e-mail com uma North Star Metric definida (analytics e growth).",
  ],
};

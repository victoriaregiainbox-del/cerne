import type { CurriculoBlueprint } from "../schema";

export const slug = "ingles";
export const aliases = [
  "inglês",
  "ingles",
  "aprender inglês",
  "aprender ingles",
  "inglês do zero",
  "ingles do zero",
  "inglês para iniciante",
  "ingles para iniciante",
  "inglês para iniciantes",
  "curso de inglês",
  "curso de ingles",
  "inglês como língua estrangeira",
  "english as a foreign language",
  "estudar inglês",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "Inglês como Língua Estrangeira: do Zero ao Intermediário/Avançado",
  descricao:
    "Trilha completa de inglês para quem começa do zero e quer chegar a um nível intermediário/avançado: da pronúncia e dos fundamentos gramaticais até a compreensão de inglês autêntico (listening e reading) e a produção oral e escrita em situações reais de conversação, viagem e trabalho.",
  area: "Idiomas",
  eixos: [
    {
      titulo: "Fundamentos do inglês",
      descricao:
        "A base do idioma para quem parte do zero: os sons do inglês, o verbo to be, o presente simples e o vocabulário essencial para montar as primeiras frases com segurança.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Alfabeto fonético e pronúncia do inglês",
          descricao:
            "Os sons do inglês e como transcrevê-los usando o Alfabeto Fonético Internacional (IPA), incluindo sons que não existem em português e o papel da sílaba tônica no significado das palavras.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue reconhecer e reproduzir os principais símbolos do Alfabeto Fonético Internacional (IPA) usados para o inglês.",
            "Consegue diferenciar sons vocálicos que não existem em português, como /iː/ em sheep e /ɪ/ em ship.",
            "Consegue identificar a sílaba tônica de uma palavra a partir de sua transcrição fonética.",
            "Consegue explicar por que a ortografia do inglês não indica a pronúncia de forma confiável.",
          ],
          preRequisitos: [],
          errosComuns: [
            "Pronunciar palavras em inglês aplicando as regras de leitura do português, ignorando a transcrição fonética.",
            "Confundir os sons /iː/ (sheep) e /ɪ/ (ship), tornando duas palavras diferentes indistinguíveis na fala.",
            "Ignorar a sílaba tônica e pronunciar todas as sílabas de uma palavra com a mesma intensidade.",
            "Pronunciar o \"r\" final de palavras como car ou better de forma forte, no estilo do português.",
          ],
          criterioDominio:
            "A pessoa lê em voz alta uma lista de 15 palavras novas a partir de sua transcrição em IPA, pronunciando corretamente os sons e a sílaba tônica de pelo menos 12 delas.",
          tiposExercicio: ["PRATICA", "FLASHCARD", "LEITURA"],
          glossario: [
            { termo: "IPA (International Phonetic Alphabet)", definicao: "Sistema de símbolos que representa cada som da fala de forma única, independente da ortografia da palavra." },
            { termo: "Sílaba tônica (word stress)", definicao: "A sílaba pronunciada com mais intensidade e duração dentro de uma palavra, capaz de mudar o significado dependendo de onde recai." },
            { termo: "Par mínimo (minimal pair)", definicao: "Duas palavras que diferem por apenas um som, usadas para treinar a percepção de sons parecidos, como ship e sheep." },
            { termo: "Som vocálico curto/longo", definicao: "Distinção de duração entre vogais do inglês que não existe em português e que muda o significado da palavra." },
          ],
          topicos: [
            { titulo: "O Alfabeto Fonético Internacional (IPA) aplicado ao inglês", descricao: "Como ler uma transcrição fonética e por que ela é mais confiável que a ortografia." },
            { titulo: "Vogais curtas e longas: /ɪ/, /iː/, /ʊ/, /uː/", descricao: "Pares de vogais que soam parecidas para falantes de português, mas mudam o significado da palavra." },
            { titulo: "Sons que não existem em português: /θ/, /ð/, /æ/", descricao: "Como posicionar a língua e os lábios para produzir sons ausentes no repertório do português." },
            { titulo: "Sílaba tônica (word stress) e seu impacto no significado", descricao: "Palavras que mudam de classe gramatical dependendo de onde a tonicidade recai, como record (substantivo) e record (verbo)." },
            { titulo: "Consoantes aspiradas e o \"r\" americano vs. britânico", descricao: "Diferenças de pronúncia entre variantes do inglês para consoantes como p, t, k e para o som de r." },
            { titulo: "Pares mínimos (minimal pairs) para treinar a diferenciação de sons", descricao: "Listas práticas de pares mínimos para exercitar o ouvido e a produção oral." },
          ],
        },
        {
          titulo: "O verbo to be e frases afirmativas, negativas e interrogativas",
          descricao:
            "O verbo mais frequente do inglês: como conjugá-lo, usá-lo em frases afirmativas, negativas e interrogativas, e as contrações que aparecem o tempo todo na fala natural.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue conjugar o verbo to be corretamente (am/is/are) de acordo com o sujeito da frase.",
            "Consegue construir frases afirmativas, negativas e interrogativas usando to be sem consultar referência.",
            "Consegue usar contrações do verbo to be (I'm, you're, isn't) de forma natural na fala.",
            "Consegue se apresentar (nome, idade, nacionalidade, profissão) usando apenas o verbo to be.",
          ],
          preRequisitos: ["Alfabeto fonético e pronúncia do inglês"],
          errosComuns: [
            "Usar \"is\" com pronomes plurais, como em \"they is\" em vez de \"they are\".",
            "Esquecer o verbo to be em frases onde o português dispensa verbo de ligação, como orações de idade.",
            "Formar perguntas mantendo a ordem afirmativa, como \"You are ready?\" em vez de \"Are you ready?\".",
            "Confundir a contração \"it's\" (it is) com o possessivo \"its\".",
          ],
          criterioDominio:
            "A pessoa produz oralmente e por escrito um parágrafo curto de autoapresentação usando to be em pelo menos três formas diferentes (afirmativa, negativa, interrogativa).",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Verbo de ligação (linking verb)", definicao: "Verbo que conecta o sujeito a uma informação sobre ele, sem indicar ação, como to be." },
            { termo: "Contração", definicao: "Forma reduzida de duas palavras faladas juntas, como I'm no lugar de I am." },
            { termo: "Inversão sujeito-verbo", definicao: "Mudança na ordem entre sujeito e verbo auxiliar para formar uma pergunta, como em \"Are you...\"." },
            { termo: "Pronome sujeito", definicao: "Pronome que exerce a função de sujeito na frase, como I, you, he, she, it, we, they." },
          ],
          topicos: [
            { titulo: "Conjugação de to be: am, is, are", descricao: "Qual forma usar para cada pronome sujeito." },
            { titulo: "Frases afirmativas e negativas com to be", descricao: "Como negar uma frase com to be usando not e as contrações correspondentes." },
            { titulo: "Perguntas com to be e inversão sujeito-verbo", descricao: "Como transformar uma afirmação em pergunta invertendo a posição do verbo." },
            { titulo: "Contrações (I'm, you're, isn't, aren't)", descricao: "As contrações mais usadas na fala e na escrita informal." },
            { titulo: "Usando to be para se apresentar: nome, idade, nacionalidade, profissão", descricao: "Frases-modelo para uma autoapresentação básica." },
          ],
        },
        {
          titulo: "Presente simples e rotina diária",
          descricao:
            "O tempo verbal usado para hábitos e verdades gerais: conjugação, formação de perguntas e negativas com do/does, e o vocabulário necessário para descrever uma rotina diária.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue conjugar verbos regulares no presente simples, incluindo a terceira pessoa do singular com -s/-es.",
            "Consegue formar perguntas e negativas no presente simples usando os auxiliares do/does.",
            "Consegue usar advérbios de frequência (always, usually, never) posicionados corretamente na frase.",
            "Consegue descrever sua própria rotina diária usando pelo menos oito verbos no presente simples.",
          ],
          preRequisitos: ["O verbo to be e frases afirmativas, negativas e interrogativas"],
          errosComuns: [
            "Esquecer o -s da terceira pessoa do singular, dizendo \"he go\" em vez de \"he goes\".",
            "Usar \"do\" como auxiliar com he/she/it em vez de \"does\", dizendo \"he do like\" em vez de \"he does like\".",
            "Colocar o advérbio de frequência no final da frase em vez de antes do verbo principal.",
            "Confundir presente simples com presente contínuo ao descrever hábitos versus ações no momento da fala.",
          ],
          criterioDominio:
            "A pessoa descreve sua rotina diária em pelo menos oito frases no presente simples, incluindo ao menos uma pergunta e uma negativa formadas corretamente com do/does.",
          tiposExercicio: ["PRATICA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Presente simples", definicao: "Tempo verbal usado para hábitos, rotinas e verdades gerais em inglês." },
            { termo: "Terceira pessoa do singular", definicao: "Forma verbal usada com he, she e it, que recebe -s ou -es no presente simples." },
            { termo: "Auxiliar do/does", definicao: "Verbos usados para formar perguntas e negativas no presente simples, sem alterar o verbo principal." },
            { termo: "Advérbio de frequência", definicao: "Palavra que indica com que frequência algo acontece, como always, usually, sometimes e never." },
          ],
          topicos: [
            { titulo: "Conjugação do presente simples e o -s da terceira pessoa", descricao: "Regras de ortografia ao adicionar -s ou -es ao verbo." },
            { titulo: "Negativas com don't e doesn't", descricao: "Como negar uma frase no presente simples sem conjugar o verbo principal." },
            { titulo: "Perguntas com do e does", descricao: "Estrutura de perguntas no presente simples e a posição do sujeito." },
            { titulo: "Advérbios de frequência e sua posição na frase", descricao: "Onde colocar always, usually, never e outros advérbios em relação ao verbo." },
            { titulo: "Verbos de rotina diária (wake up, commute, have lunch)", descricao: "Vocabulário essencial para descrever um dia típico." },
            { titulo: "Presente simples vs. presente contínuo: hábito vs. momento", descricao: "Critério prático para escolher entre os dois tempos verbais." },
          ],
        },
        {
          titulo: "Substantivos, artigos, plural e pronomes",
          descricao:
            "Como o inglês organiza substantivos contáveis e incontáveis, quando usar artigos, como formar o plural e como usar pronomes pessoais, objetos e possessivos corretamente.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue diferenciar substantivos contáveis e incontáveis e escolher o artigo (a/an/the) adequado a cada um.",
            "Consegue formar o plural regular e os principais plurais irregulares do inglês.",
            "Consegue usar pronomes pessoais, possessivos e de objeto corretamente em uma frase.",
            "Consegue decidir quando omitir o artigo em inglês, mesmo quando o português exigiria um.",
          ],
          preRequisitos: ["Presente simples e rotina diária"],
          errosComuns: [
            "Usar \"a\" antes de palavras que começam com som de vogal em vez de \"an\".",
            "Tratar substantivos incontáveis como information ou advice como se tivessem plural (\"informations\").",
            "Traduzir literalmente o uso de artigos do português, inserindo \"the\" onde o inglês não usa artigo algum.",
            "Confundir pronome objeto (me, him, them) com pronome sujeito (I, he, they) na mesma frase.",
          ],
          criterioDominio:
            "A pessoa escreve uma descrição curta de um lugar ou objeto usando corretamente artigos, substantivos contáveis/incontáveis no plural quando aplicável, e pelo menos três tipos de pronome.",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Substantivo contável", definicao: "Substantivo que pode ser contado e ter plural, como book/books." },
            { termo: "Substantivo incontável", definicao: "Substantivo que não tem plural nem é usado com números diretamente, como information ou advice." },
            { termo: "Artigo definido/indefinido", definicao: "The é o artigo definido (referência específica); a/an são artigos indefinidos (referência genérica)." },
            { termo: "Plural irregular", definicao: "Forma de plural que não segue a regra de adicionar -s, como child/children e man/men." },
          ],
          topicos: [
            { titulo: "Substantivos contáveis e incontáveis", descricao: "Como identificar cada tipo e o impacto disso no uso de artigos e quantificadores." },
            { titulo: "Artigos a, an e the: quando usar e quando omitir", descricao: "Regras práticas de uso e os casos em que o inglês dispensa artigo." },
            { titulo: "Plural regular e plurais irregulares (child/children, man/men)", descricao: "Padrões de formação do plural e as exceções mais frequentes." },
            { titulo: "Pronomes pessoais, de objeto e possessivos", descricao: "Diferença de função entre I/me/my e os demais pronomes." },
            { titulo: "Adjetivos possessivos vs. pronomes possessivos (my vs. mine)", descricao: "Quando usar cada forma dentro da frase." },
          ],
        },
      ],
    },
    {
      titulo: "Gramática e estruturas intermediárias",
      descricao:
        "Os tempos verbais do passado, presente perfeito e futuro, além de condicionais, voz passiva e phrasal verbs: as estruturas que marcam a transição de um inglês básico para um inglês intermediário funcional.",
      nivel: "INTERMEDIARIO",
      ordem: 1,
      modulos: [
        {
          titulo: "Passado simples e passado contínuo",
          descricao:
            "Como narrar eventos passados combinando o passado simples com o passado contínuo, incluindo os verbos irregulares mais frequentes da língua.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue conjugar verbos regulares e os principais verbos irregulares no passado simples.",
            "Consegue formar perguntas e negativas no passado simples com o auxiliar did.",
            "Consegue usar o passado contínuo para descrever uma ação em andamento interrompida por outra.",
            "Consegue narrar uma sequência de eventos passados combinando passado simples e passado contínuo.",
          ],
          preRequisitos: ["Substantivos, artigos, plural e pronomes"],
          errosComuns: [
            "Adicionar -ed a verbos irregulares, produzindo formas como \"goed\" em vez de \"went\".",
            "Manter o verbo principal conjugado ao formar pergunta ou negativa com did, como \"did you went\" em vez de \"did you go\".",
            "Confundir quando usar passado simples e quando usar passado contínuo na mesma narrativa.",
            "Esquecer de dobrar a consoante final em verbos regulares como stop/stopped.",
          ],
          criterioDominio:
            "A pessoa narra por escrito um evento passado de pelo menos oito frases, combinando corretamente passado simples e passado contínuo e usando ao menos um verbo irregular.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Verbo irregular", definicao: "Verbo cujo passado e particípio não seguem a regra de adicionar -ed, como go/went/gone." },
            { termo: "Auxiliar did", definicao: "Verbo auxiliar usado para formar perguntas e negativas no passado simples." },
            { termo: "Passado contínuo", definicao: "Tempo verbal formado com was/were + -ing, usado para uma ação em andamento no passado." },
            { termo: "Marcador temporal do passado", definicao: "Expressão que situa a ação no tempo, como yesterday, last week e ago." },
          ],
          topicos: [
            { titulo: "Passado simples: verbos regulares e a terminação -ed", descricao: "Regras de pronúncia e ortografia da terminação -ed." },
            { titulo: "Os verbos irregulares mais frequentes (go, have, do, see, take)", descricao: "Memorização ativa das formas de passado e particípio mais usadas." },
            { titulo: "Perguntas e negativas no passado simples com did", descricao: "Estrutura de pergunta e negativa sem conjugar o verbo principal." },
            { titulo: "Passado contínuo: formação com was/were + -ing", descricao: "Como construir e quando usar o passado contínuo." },
            { titulo: "Combinando passado simples e contínuo em uma narrativa", descricao: "Como sinalizar que uma ação interrompeu outra em andamento." },
            { titulo: "Marcadores temporais do passado (yesterday, last week, ago)", descricao: "Expressões que situam a narrativa no tempo." },
          ],
        },
        {
          titulo: "Presente perfeito e futuro",
          descricao:
            "O tempo verbal que liga passado e presente, e as diferentes formas de expressar futuro em inglês conforme a intenção de quem fala.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue explicar a diferença de sentido entre presente perfeito e passado simples em um mesmo contexto.",
            "Consegue usar corretamente for e since para indicar duração no presente perfeito.",
            "Consegue escolher entre will, going to e presente contínuo para expressar futuro conforme a intenção.",
            "Consegue formar o presente perfeito contínuo para enfatizar a duração de uma ação ainda em curso.",
          ],
          preRequisitos: ["Passado simples e passado contínuo"],
          errosComuns: [
            "Usar presente perfeito com marcadores de tempo específico e finalizado, como em \"I have seen him yesterday\".",
            "Confundir for (duração) com since (ponto de início) ao falar de presente perfeito.",
            "Usar will para planos já decididos, quando going to seria mais apropriado.",
            "Formar o particípio passado de verbos irregulares incorretamente, como \"have went\" em vez de \"have gone\".",
          ],
          criterioDominio:
            "A pessoa escreve um parágrafo comparando experiências de vida (presente perfeito) com planos futuros (will/going to), justificando a escolha de cada tempo verbal.",
          tiposExercicio: ["PRATICA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Presente perfeito", definicao: "Tempo verbal formado com have/has + particípio passado, que liga uma ação passada ao presente." },
            { termo: "Particípio passado", definicao: "Forma do verbo usada com have/has (presente perfeito) e com to be (voz passiva)." },
            { termo: "Futuro com will", definicao: "Forma usada para previsões e decisões tomadas no momento da fala." },
            { termo: "Futuro com going to", definicao: "Forma usada para planos e intenções já decididos antes do momento da fala." },
            { termo: "Presente perfeito contínuo", definicao: "Formado com have/has been + -ing, enfatiza a duração de uma ação ainda em curso." },
          ],
          topicos: [
            { titulo: "Presente perfeito: formação com have/has + particípio", descricao: "Estrutura básica e os principais particípios irregulares." },
            { titulo: "Presente perfeito vs. passado simples: experiência vs. momento definido", descricao: "Critério para decidir qual tempo verbal usar conforme o contexto." },
            { titulo: "For e since na indicação de duração", descricao: "Diferença entre indicar um período (for) e um ponto de início (since)." },
            { titulo: "Futuro com will para previsões e decisões espontâneas", descricao: "Casos de uso típicos de will em oposição a going to." },
            { titulo: "Futuro com going to para planos e intenções", descricao: "Quando going to comunica um plano já decidido." },
            { titulo: "Presente perfeito contínuo (have been + -ing)", descricao: "Como e quando enfatizar a duração de uma ação ainda não concluída." },
          ],
        },
        {
          titulo: "Condicionais e voz passiva",
          descricao:
            "As três estruturas condicionais mais usadas no inglês do dia a dia e a voz passiva, incluindo quando ela é mais natural do que a voz ativa.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue formar e diferenciar o condicional zero, o primeiro e o segundo condicional em inglês.",
            "Consegue explicar em que situação usar o segundo condicional em vez do primeiro.",
            "Consegue transformar uma frase da voz ativa para a voz passiva mantendo o sentido original.",
            "Consegue reconhecer quando a voz passiva é mais natural que a ativa em um texto em inglês.",
          ],
          preRequisitos: ["Presente perfeito e futuro"],
          errosComuns: [
            "Usar \"will\" na oração condicional (if-clause) em vez de reservá-lo para a oração principal.",
            "Confundir o primeiro condicional (situação real e possível) com o segundo (hipotética e improvável).",
            "Esquecer de conjugar o verbo to be corretamente ao formar a voz passiva, confundindo \"is made\" com \"was made\".",
            "Tentar formar voz passiva de verbos intransitivos, que não podem ser passivados.",
          ],
          criterioDominio:
            "A pessoa escreve três frases condicionais (zero, primeiro e segundo tipo) e reescreve duas frases ativas na voz passiva sem alterar o significado.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Condicional zero", definicao: "Estrutura usada para verdades gerais e regras, com presente simples nas duas orações." },
            { termo: "Primeiro condicional", definicao: "Estrutura usada para situações reais e possíveis no futuro, com if + presente simples e will na oração principal." },
            { termo: "Segundo condicional", definicao: "Estrutura usada para situações hipotéticas ou improváveis, com if + passado simples e would na oração principal." },
            { termo: "Voz passiva", definicao: "Construção em que o sujeito da frase recebe a ação em vez de praticá-la, formada com to be + particípio passado." },
            { termo: "Verbo transitivo", definicao: "Verbo que exige um objeto direto e que, por isso, pode ser transformado em voz passiva." },
          ],
          topicos: [
            { titulo: "Condicional zero: verdades gerais e regras", descricao: "Estrutura e exemplos de fatos sempre verdadeiros." },
            { titulo: "Primeiro condicional: situações reais e possíveis no futuro", descricao: "Como formar e quando usar essa estrutura." },
            { titulo: "Segundo condicional: situações hipotéticas e improváveis", descricao: "Diferença de sentido em relação ao primeiro condicional." },
            { titulo: "Formação da voz passiva: to be + particípio passado", descricao: "Estrutura básica em diferentes tempos verbais." },
            { titulo: "Quando usar voz passiva em vez de voz ativa", descricao: "Critérios de escolha quando o agente da ação é desconhecido ou irrelevante." },
            { titulo: "Voz passiva em diferentes tempos verbais", descricao: "Como a voz passiva muda de forma no presente, passado e futuro." },
          ],
        },
        {
          titulo: "Phrasal verbs, verbos modais e conectores",
          descricao:
            "Verbos modais para expressar habilidade, obrigação e possibilidade, phrasal verbs do dia a dia, e conectores que dão coesão a um texto em inglês.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue usar verbos modais (can, must, should, might) para expressar habilidade, obrigação e possibilidade.",
            "Consegue interpretar o significado de phrasal verbs comuns a partir do contexto, mesmo sem tradução literal.",
            "Consegue empregar conectores (however, although, because) para ligar ideias de forma coesa em um texto.",
            "Consegue diferenciar phrasal verbs separáveis e inseparáveis ao posicionar o objeto na frase.",
          ],
          preRequisitos: ["Condicionais e voz passiva"],
          errosComuns: [
            "Traduzir phrasal verbs palavra por palavra, perdendo o sentido idiomático da expressão.",
            "Usar \"must\" para regras do passado, quando \"had to\" é a forma correta.",
            "Separar um phrasal verb inseparável, colocando o objeto entre o verbo e a partícula.",
            "Confundir \"although\" (conjunção) com \"however\" (advérbio) na estrutura da frase.",
          ],
          criterioDominio:
            "A pessoa escreve um texto curto usando pelo menos quatro phrasal verbs, dois verbos modais diferentes e três conectores distintos de forma coesa.",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Phrasal verb", definicao: "Combinação de verbo e partícula (advérbio ou preposição) cujo significado costuma ser diferente da soma das partes, como give up." },
            { termo: "Verbo modal", definicao: "Verbo auxiliar como can, must, should e might, usado para expressar habilidade, obrigação, possibilidade ou conselho." },
            { termo: "Phrasal verb separável", definicao: "Phrasal verb cujo objeto pode ficar entre o verbo e a partícula, como em \"turn the light off\"." },
            { termo: "Conector (linking word)", definicao: "Palavra ou expressão que liga ideias em um texto, indicando contraste, causa, adição ou sequência." },
          ],
          topicos: [
            { titulo: "Verbos modais de habilidade e possibilidade (can, could, might)", descricao: "Diferenças de sentido entre os modais de possibilidade." },
            { titulo: "Verbos modais de obrigação e conselho (must, have to, should)", descricao: "Nuances entre obrigação externa, necessidade pessoal e conselho." },
            { titulo: "Phrasal verbs do dia a dia (give up, look for, get along)", descricao: "Os phrasal verbs mais frequentes na comunicação cotidiana." },
            { titulo: "Phrasal verbs separáveis vs. inseparáveis", descricao: "Como saber se o objeto pode ou não ficar entre o verbo e a partícula." },
            { titulo: "Conectores de contraste e causa (however, although, because, since)", descricao: "Como ligar ideias opostas ou explicar uma causa com naturalidade." },
            { titulo: "Conectores de sequência e adição (moreover, furthermore, then)", descricao: "Como organizar ideias em ordem lógica dentro de um texto." },
          ],
        },
      ],
    },
    {
      titulo: "Compreensão oral e leitura",
      descricao:
        "Estratégias específicas de listening e reading para entender inglês autêntico — falado em velocidade natural e escrito em textos reais — sem depender de tradução palavra por palavra.",
      nivel: "AVANCADO",
      ordem: 2,
      modulos: [
        {
          titulo: "Fundamentos de listening comprehension",
          descricao:
            "Técnicas para entender áudio em inglês sem travar em cada palavra desconhecida, incluindo o reconhecimento de contrações e reduções da fala natural.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue aplicar a técnica de listening for gist para captar a ideia geral de um áudio sem entender cada palavra.",
            "Consegue identificar informações específicas (listening for detail) em um áudio curto, como números e nomes.",
            "Consegue reconhecer contrações e reduções fonéticas típicas da fala natural, como gonna, wanna e dunno.",
            "Consegue usar o contexto para inferir o significado de uma palavra não compreendida durante a escuta.",
          ],
          preRequisitos: ["Phrasal verbs, verbos modais e conectores"],
          errosComuns: [
            "Tentar traduzir mentalmente cada palavra do áudio em vez de acompanhar o sentido geral.",
            "Travar ao não reconhecer uma palavra e perder o restante da frase por causa disso.",
            "Não reconhecer contrações faladas (gonna, wanna) por só ter estudado a forma escrita completa.",
            "Depender de legendas em português em vez de treinar a compreensão apenas pelo áudio.",
          ],
          criterioDominio:
            "A pessoa ouve um áudio de até três minutos em inglês, sem legenda, e consegue responder corretamente a perguntas de ideia geral e de detalhe específico sobre o conteúdo.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Listening for gist", definicao: "Estratégia de ouvir buscando a ideia geral do áudio, sem se preocupar em entender cada palavra." },
            { termo: "Listening for detail", definicao: "Estratégia de ouvir buscando uma informação específica, como um número, nome ou data." },
            { termo: "Contração fonética", definicao: "Redução da pronúncia de uma expressão na fala natural, como gonna no lugar de going to." },
            { termo: "Inferência lexical", definicao: "Deduzir o significado de uma palavra desconhecida a partir do contexto em que ela aparece." },
          ],
          topicos: [
            { titulo: "Listening for gist: captando a ideia geral", descricao: "Como ouvir sem se prender a cada palavra individual." },
            { titulo: "Listening for detail: números, nomes e datas", descricao: "Técnicas para capturar informações específicas em um áudio." },
            { titulo: "Contrações e reduções da fala natural (gonna, wanna, dunno)", descricao: "As reduções mais comuns da fala espontânea em inglês." },
            { titulo: "Inferindo significado pelo contexto durante a escuta", descricao: "Como usar pistas do restante da frase para deduzir uma palavra não compreendida." },
            { titulo: "Estratégias para lidar com palavras desconhecidas sem travar", descricao: "Como continuar acompanhando o áudio mesmo perdendo uma palavra pontual." },
          ],
        },
        {
          titulo: "Estratégias de reading comprehension",
          descricao:
            "Técnicas de leitura em inglês que vão além de traduzir palavra por palavra: skimming, scanning e o uso de pistas morfológicas para deduzir vocabulário desconhecido.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue aplicar skimming para identificar o tema geral de um texto antes de lê-lo por completo.",
            "Consegue aplicar scanning para localizar uma informação específica em um texto longo rapidamente.",
            "Consegue inferir o significado de uma palavra desconhecida a partir de prefixos, sufixos e contexto.",
            "Consegue identificar a ideia principal e as ideias de apoio de um parágrafo em inglês.",
          ],
          preRequisitos: ["Fundamentos de listening comprehension"],
          errosComuns: [
            "Parar a leitura para procurar no dicionário toda palavra desconhecida, perdendo o fluxo do texto.",
            "Ler um texto longo palavra por palavra em vez de primeiro identificar sua estrutura geral.",
            "Não usar pistas morfológicas, como prefixos (un-) e sufixos (-tion), para deduzir significado.",
            "Confundir a ideia principal do parágrafo com um exemplo ou detalhe secundário.",
          ],
          criterioDominio:
            "A pessoa lê um artigo de até 500 palavras em inglês e produz um resumo de três frases identificando corretamente a ideia principal e dois pontos de apoio.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Skimming", definicao: "Leitura rápida para captar o tema geral de um texto, sem ler cada palavra." },
            { termo: "Scanning", definicao: "Leitura rápida em busca de uma informação específica, como uma data ou um nome." },
            { termo: "Ideia principal (main idea)", definicao: "A informação central que um parágrafo ou texto quer comunicar, sustentada pelas demais frases." },
            { termo: "Morfologia (prefixo/sufixo)", definicao: "Partes que se anexam a uma palavra e alteram seu sentido ou classe gramatical, como un- e -tion." },
          ],
          topicos: [
            { titulo: "Skimming: identificando o tema geral de um texto", descricao: "Como ler os primeiros e últimos parágrafos e as frases-tópico para captar o assunto." },
            { titulo: "Scanning: localizando informação específica rapidamente", descricao: "Como percorrer o texto em busca de um dado pontual sem ler tudo." },
            { titulo: "Pistas morfológicas: prefixos e sufixos comuns", descricao: "Como prefixos e sufixos ajudam a deduzir o significado de palavras novas." },
            { titulo: "Identificando ideia principal e ideias de apoio", descricao: "Como distinguir a tese de um parágrafo dos exemplos que a sustentam." },
            { titulo: "Lendo sem parar em cada palavra desconhecida", descricao: "Como manter o fluxo de leitura tolerando alguma incerteza de vocabulário." },
          ],
        },
        {
          titulo: "Vocabulário avançado e collocations",
          descricao:
            "Combinações de palavras que soam naturais em inglês (collocations), expressões idiomáticas, falsos cognatos e as diferenças sutis entre sinônimos.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue usar collocations comuns, como make a decision e take a break, em vez de combinações traduzidas literalmente do português.",
            "Consegue diferenciar sinônimos com conotações distintas, como big, huge e enormous, conforme o registro do texto.",
            "Consegue identificar e usar expressões idiomáticas comuns em contexto apropriado.",
            "Consegue reconhecer falsos cognatos (false friends) entre inglês e português.",
          ],
          preRequisitos: ["Estratégias de reading comprehension"],
          errosComuns: [
            "Traduzir collocations literalmente do português, criando combinações estranhas como \"do a mistake\" em vez de \"make a mistake\".",
            "Confundir \"actually\" com \"atualmente\" por causa da semelhança sonora com o português (falso cognato).",
            "Usar uma expressão idiomática fora do registro adequado, como em um contexto muito formal.",
            "Ignorar a diferença de intensidade entre sinônimos, usando \"huge\" e \"big\" como se fossem sempre intercambiáveis.",
          ],
          criterioDominio:
            "A pessoa escreve um texto curto usando corretamente pelo menos cinco collocations, uma expressão idiomática e evitando ao menos dois falsos cognatos comuns.",
          tiposExercicio: ["PRATICA", "FLASHCARD", "QUESTAO"],
          glossario: [
            { termo: "Collocation", definicao: "Combinação de palavras que soa natural para falantes nativos, como make a decision, em vez de outras combinações possíveis mas incomuns." },
            { termo: "Falso cognato (false friend)", definicao: "Palavra parecida entre dois idiomas, mas com significados diferentes, como actually (na verdade) e atualmente." },
            { termo: "Expressão idiomática (idiom)", definicao: "Expressão cujo significado não pode ser deduzido da soma literal das palavras, como \"break the ice\"." },
            { termo: "Registro linguístico", definicao: "O grau de formalidade adequado a um contexto de comunicação, do muito formal ao muito informal." },
          ],
          topicos: [
            { titulo: "Collocations com make, do, take e get", descricao: "As combinações mais frequentes e como memorizá-las em blocos, não palavra por palavra." },
            { titulo: "Falsos cognatos comuns entre inglês e português", descricao: "Lista dos falsos cognatos que mais causam mal-entendidos." },
            { titulo: "Expressões idiomáticas do dia a dia", descricao: "Idioms frequentes na fala cotidiana e seu contexto de uso apropriado." },
            { titulo: "Sinônimos e diferenças de intensidade e registro", descricao: "Como escolher entre sinônimos que parecem intercambiáveis, mas não são." },
            { titulo: "Ampliando vocabulário por campos semânticos", descricao: "Estratégia de aprender palavras agrupadas por tema em vez de listas soltas." },
          ],
        },
        {
          titulo: "Compreensão de sotaques e inglês autêntico",
          descricao:
            "Como lidar com a diversidade de sotaques do inglês falado no mundo e progredir para consumir conteúdo autêntico (podcasts, vídeos, séries) sem depender de tradução.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue identificar diferenças básicas de pronúncia entre o inglês americano e o britânico.",
            "Consegue acompanhar um podcast ou vídeo autêntico em inglês sem legenda em português.",
            "Consegue avaliar o próprio nível de compreensão e escolher material de dificuldade adequada.",
            "Consegue reconhecer marcadores de discurso informal usados em conversas espontâneas, como like, you know e I mean.",
          ],
          preRequisitos: ["Vocabulário avançado e collocations"],
          errosComuns: [
            "Assumir que o inglês americano e o britânico têm exatamente a mesma pronúncia e vocabulário.",
            "Escolher material autêntico muito acima do próprio nível e desistir por frustração.",
            "Ignorar marcadores de discurso informais, tentando entendê-los literalmente palavra por palavra.",
            "Depender permanentemente de legendas em português em vez de progredir para legendas em inglês ou nenhuma.",
          ],
          criterioDominio:
            "A pessoa assiste a um episódio de podcast ou vídeo autêntico de até 10 minutos, sem legenda em português, e consegue resumir oralmente ou por escrito os pontos principais.",
          tiposExercicio: ["PRATICA", "LEITURA", "PROJETO"],
          glossario: [
            { termo: "Sotaque (accent)", definicao: "Forma característica de pronunciar os sons de um idioma, associada a uma região ou grupo de falantes." },
            { termo: "Inglês americano vs. britânico", definicao: "As duas principais variantes de referência do inglês, com diferenças de pronúncia, vocabulário e algumas regras ortográficas." },
            { termo: "Marcador de discurso (discourse marker)", definicao: "Palavra ou expressão que organiza a fala espontânea sem acrescentar conteúdo literal, como well, so e you know." },
            { termo: "Material autêntico", definicao: "Conteúdo produzido originalmente para falantes nativos, não adaptado para quem está aprendendo o idioma." },
          ],
          topicos: [
            { titulo: "Diferenças de pronúncia entre inglês americano e britânico", descricao: "Principais contrastes de vogais, do som de r e da entonação entre as duas variantes." },
            { titulo: "Diferenças de vocabulário entre variantes do inglês (apartment vs. flat)", descricao: "Palavras que mudam conforme a variante do inglês falada." },
            { titulo: "Marcadores de discurso informais (like, you know, I mean)", descricao: "Como esses marcadores organizam a fala espontânea sem carregar significado literal." },
            { titulo: "Escolhendo material autêntico no nível certo de dificuldade", descricao: "Como calibrar a dificuldade do conteúdo para evitar frustração ou estagnação." },
            { titulo: "Progredindo de legendas em português para legendas em inglês e depois nenhuma", descricao: "Um caminho gradual para reduzir a dependência de tradução." },
          ],
        },
      ],
    },
    {
      titulo: "Produção oral e escrita para situações reais",
      descricao:
        "Transformar a compreensão do idioma em produção ativa: conversar com fluência, escrever textos e e-mails apropriados a cada contexto, e usar o inglês em viagens e no ambiente de trabalho.",
      nivel: "ESPECIALIZACAO",
      ordem: 3,
      modulos: [
        {
          titulo: "Conversação e fluência oral",
          descricao:
            "Estratégias práticas para manter uma conversa em inglês com naturalidade: small talk, entonação, reparo conversacional e expressão de opinião.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue manter uma conversa de introdução (small talk) sobre temas cotidianos por pelo menos dois minutos.",
            "Consegue usar estratégias de reparo conversacional, como paraphrasing e asking for repetition, quando não entende algo.",
            "Consegue usar entonação e ritmo apropriados para soar mais natural em vez de robótico.",
            "Consegue expressar opinião, concordância e discordância de forma educada em inglês.",
          ],
          preRequisitos: ["Compreensão de sotaques e inglês autêntico"],
          errosComuns: [
            "Traduzir mentalmente cada frase do português antes de falar, tornando a fala lenta e artificial.",
            "Falar com entonação plana, sem variação de ritmo, o que soa pouco natural em inglês.",
            "Não ter uma estratégia para pedir repetição ou esclarecimento, travando a conversa por completo.",
            "Evitar expressar discordância por medo de errar, limitando-se a respostas monossilábicas.",
          ],
          criterioDominio:
            "A pessoa mantém uma conversa de pelo menos cinco minutos com um interlocutor (humano ou gravado) sobre um tema cotidiano, usando ao menos uma estratégia de reparo conversacional.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Small talk", definicao: "Conversa leve sobre temas neutros (clima, fim de semana) usada para iniciar ou manter interação social." },
            { termo: "Fluência (fluency)", definicao: "Capacidade de falar de forma contínua e natural, sem pausas excessivas para buscar palavras ou estrutura." },
            { termo: "Estratégia de reparo conversacional", definicao: "Recurso usado para lidar com falhas de comunicação, como pedir repetição ou reformular o que foi dito." },
            { termo: "Entonação (intonation)", definicao: "Variação da melodia da fala, que sinaliza sentido, emoção e tipo de frase (afirmação, pergunta, surpresa)." },
          ],
          topicos: [
            { titulo: "Small talk: cumprimentos, clima e temas neutros", descricao: "Frases-modelo para iniciar e sustentar uma conversa leve." },
            { titulo: "Estratégias de reparo: paraphrasing e asking for repetition", descricao: "Como pedir esclarecimento sem travar a conversa." },
            { titulo: "Entonação e ritmo da fala natural", descricao: "Como a melodia da frase muda seu sentido e sua naturalidade." },
            { titulo: "Expressando opinião, concordância e discordância", descricao: "Expressões educadas para concordar, discordar e justificar um ponto de vista." },
            { titulo: "Perguntas de acompanhamento para manter a conversa fluindo", descricao: "Como usar follow-up questions para não deixar a conversa morrer." },
            { titulo: "Superando o bloqueio de traduzir mentalmente antes de falar", descricao: "Técnicas para pensar diretamente em inglês durante a fala." },
          ],
        },
        {
          titulo: "Escrita de e-mails e textos formais e informais",
          descricao:
            "Como estruturar e-mails formais, ajustar o registro conforme o destinatário, e escrever mensagens informais usando as convenções da escrita casual em inglês.",
          nivelCognitivo: "CRIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue estruturar um e-mail formal em inglês com saudação, corpo e fechamento apropriados ao contexto.",
            "Consegue ajustar o registro (formal/informal) de um texto conforme o destinatário e o objetivo.",
            "Consegue escrever uma mensagem informal (chat, texto curto) usando abreviações comuns do inglês escrito casual.",
            "Consegue revisar o próprio texto em inglês identificando erros comuns de concordância e pontuação.",
          ],
          preRequisitos: ["Conversação e fluência oral"],
          errosComuns: [
            "Usar linguagem informal demais em um e-mail profissional, como abreviações de chat.",
            "Traduzir literalmente saudações e fechamentos do português, que soam estranhos em inglês.",
            "Não revisar o e-mail antes de enviar, deixando erros de concordância entre sujeito e verbo.",
            "Escrever parágrafos longos demais sem quebra, dificultando a leitura em um e-mail.",
          ],
          criterioDominio:
            "A pessoa escreve um e-mail formal completo (pedindo uma informação ou fazendo uma solicitação profissional) e uma mensagem informal sobre o mesmo assunto, ajustando corretamente o registro em cada um.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Registro formal/informal", definicao: "O grau de formalidade escolhido para um texto, definido pelo destinatário, contexto e objetivo da comunicação." },
            { termo: "Saudação (greeting)", definicao: "Fórmula de abertura de um e-mail ou carta, como Dear Sir/Madam ou Hi." },
            { termo: "Fechamento de e-mail (sign-off)", definicao: "Fórmula de encerramento antes da assinatura, como Best regards ou Talk soon." },
            { termo: "Abreviação informal", definicao: "Forma reduzida usada em mensagens casuais, como BTW (by the way) ou ASAP (as soon as possible)." },
          ],
          topicos: [
            { titulo: "Estrutura de um e-mail formal: saudação, corpo e fechamento", descricao: "As três partes que compõem um e-mail profissional bem escrito." },
            { titulo: "Expressões de abertura e fechamento formais (I am writing to..., Best regards)", descricao: "Fórmulas prontas e apropriadas para contextos profissionais." },
            { titulo: "Registro informal em mensagens de texto e chat", descricao: "Diferenças de tom e vocabulário entre um e-mail formal e uma mensagem casual." },
            { titulo: "Abreviações comuns da escrita informal (BTW, ASAP, FYI)", descricao: "As abreviações mais usadas em chats e mensagens curtas." },
            { titulo: "Erros comuns de concordância e pontuação na escrita", descricao: "Os deslizes mais frequentes de quem escreve em inglês como segunda língua." },
            { titulo: "Revisão do próprio texto antes de enviar", descricao: "Checklist prático de revisão para um e-mail antes de enviá-lo." },
          ],
        },
        {
          titulo: "Inglês para viagem e situações do dia a dia",
          descricao:
            "Vocabulário e estruturas para situações práticas de viagem: aeroporto, hospedagem, direções, imprevistos e refeições fora de casa.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue se comunicar em situações de aeroporto, hospedagem e transporte usando vocabulário específico.",
            "Consegue pedir e dar informações de direção (directions) usando preposições de lugar corretamente.",
            "Consegue lidar com um imprevisto de viagem, como voo cancelado ou item perdido, explicando o problema em inglês.",
            "Consegue fazer um pedido em um restaurante e lidar com a conta de forma apropriada culturalmente.",
          ],
          preRequisitos: ["Escrita de e-mails e textos formais e informais"],
          errosComuns: [
            "Memorizar frases prontas sem entender sua estrutura, ficando perdido quando a resposta foge do esperado.",
            "Confundir preposições de lugar (in, on, at) ao pedir ou dar direções.",
            "Não saber vocabulário específico de imprevistos (delayed, cancelled, lost luggage), travando em situações de estresse.",
            "Desconhecer convenções culturais do país anfitrião, como a expectativa de gorjeta em restaurantes.",
          ],
          criterioDominio:
            "A pessoa simula três situações de viagem (check-in de hotel, pedir direções e lidar com um imprevisto) sustentando um diálogo coerente em inglês em cada uma.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Check-in/check-out", definicao: "Processos de entrada e saída em um hotel ou voo, com vocabulário próprio associado." },
            { termo: "Preposição de lugar (in, on, at)", definicao: "Preposições que indicam localização, cada uma usada em contextos específicos." },
            { termo: "Imprevisto de viagem", definicao: "Situação inesperada durante uma viagem, como atraso, cancelamento ou perda de bagagem." },
            { termo: "Gorjeta (tip)", definicao: "Valor extra dado por um serviço, cuja expectativa varia bastante entre países de língua inglesa." },
          ],
          topicos: [
            { titulo: "Vocabulário de aeroporto e check-in de hotel", descricao: "Termos essenciais para embarque, hospedagem e atendimento." },
            { titulo: "Pedindo e dando direções com preposições de lugar", descricao: "Estruturas para orientar ou ser orientado em um trajeto." },
            { titulo: "Lidando com imprevistos de viagem (atrasos, cancelamentos, bagagem perdida)", descricao: "Vocabulário e frases para resolver problemas comuns de viagem." },
            { titulo: "Fazendo pedidos em restaurantes e lidando com a conta", descricao: "Expressões para pedir, esclarecer dúvidas do cardápio e fechar a conta." },
            { titulo: "Convenções culturais em países de língua inglesa", descricao: "Diferenças culturais que afetam a comunicação em viagens, como gorjeta e formalidade." },
          ],
        },
        {
          titulo: "Inglês para o ambiente de trabalho",
          descricao:
            "Como participar de reuniões, estruturar apresentações, resumir a própria experiência profissional e se sair bem em uma entrevista de emprego em inglês.",
          nivelCognitivo: "CRIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue participar de uma reunião em inglês, expressando opinião e fazendo perguntas de esclarecimento.",
            "Consegue estruturar e apresentar uma apresentação curta (presentation) em inglês com introdução, desenvolvimento e conclusão.",
            "Consegue escrever um resumo profissional (elevator pitch) sobre a própria experiência em inglês.",
            "Consegue participar de uma entrevista de emprego simulada em inglês respondendo perguntas comuns com clareza.",
          ],
          preRequisitos: ["Inglês para viagem e situações do dia a dia"],
          errosComuns: [
            "Memorizar uma apresentação decorada sem conseguir se adaptar a perguntas inesperadas.",
            "Usar vocabulário informal demais em uma reunião de negócios formal.",
            "Não preparar um vocabulário técnico específico da própria área antes de uma reunião ou entrevista.",
            "Responder perguntas de entrevista de forma vaga demais, sem exemplos concretos.",
          ],
          criterioDominio:
            "A pessoa realiza uma apresentação de três minutos sobre um tema profissional e participa de uma entrevista de emprego simulada em inglês, respondendo a pelo menos cinco perguntas comuns com clareza.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Business English", definicao: "Variante do inglês voltada para o vocabulário e as convenções do ambiente corporativo." },
            { termo: "Elevator pitch", definicao: "Resumo curto e persuasivo da própria experiência profissional, pensado para durar o tempo de uma viagem de elevador." },
            { termo: "STAR method", definicao: "Estrutura para responder perguntas comportamentais de entrevista: Situation, Task, Action, Result." },
            { termo: "Reunião (meeting)", definicao: "Encontro de trabalho com pauta e objetivo definidos, com vocabulário e convenções próprias em inglês." },
            { termo: "Pergunta de esclarecimento (clarifying question)", definicao: "Pergunta feita para confirmar o entendimento de algo dito antes de responder ou agir." },
          ],
          topicos: [
            { titulo: "Vocabulário e expressões de reuniões de negócios", descricao: "Frases para abrir, participar e encerrar uma reunião em inglês." },
            { titulo: "Estruturando uma apresentação (presentation) em inglês", descricao: "Como organizar introdução, desenvolvimento e conclusão de forma clara." },
            { titulo: "Elevator pitch: resumindo a própria experiência profissional", descricao: "Como condensar trajetória e objetivos em poucas frases persuasivas." },
            { titulo: "Perguntas comuns de entrevista de emprego em inglês", descricao: "As perguntas mais frequentes e como se preparar para elas." },
            { titulo: "O método STAR para responder perguntas comportamentais", descricao: "Como estruturar uma resposta com situação, tarefa, ação e resultado." },
            { titulo: "Vocabulário técnico da própria área de atuação", descricao: "Como levantar e estudar o vocabulário específico necessário para o próprio contexto profissional." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Um roteiro de autoapresentação gravado em áudio, usando to be e presente simples corretamente (fundamentos).",
    "Um diário de bordo semanal narrando eventos passados, combinando passado simples e passado contínuo (fundamentos).",
    "Um ensaio curto comparando experiências de vida no presente perfeito com planos futuros em will/going to (gramática intermediária).",
    "Um resumo escrito de um podcast ou vídeo autêntico em inglês, assistido sem legenda em português (compreensão oral e leitura).",
    "Uma simulação gravada de três situações de viagem: check-in de hotel, pedir direções e lidar com um imprevisto (produção oral).",
    "Uma apresentação profissional de três minutos com elevator pitch e simulação de entrevista de emprego em inglês (inglês para o trabalho).",
  ],
};

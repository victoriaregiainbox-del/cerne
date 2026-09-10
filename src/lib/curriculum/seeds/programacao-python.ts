import type { CurriculoBlueprint } from "../schema";

export const slug = "programacao-python";
export const aliases = [
  "programação",
  "programacao",
  "python",
  "python para iniciante",
  "python para iniciantes",
  "aprender python",
  "aprender a programar",
  "lógica de programação",
  "logica de programacao",
  "desenvolvimento de software",
];

export const blueprint: CurriculoBlueprint = {
  titulo: "Programação com Python",
  descricao:
    "Trilha completa para quem quer sair do zero e chegar a escrever software real com Python: da sintaxe da linguagem até organizar, testar e publicar um projeto próprio, passando pelos fundamentos de ciência da computação que valem para qualquer linguagem.",
  area: "Programação",
  eixos: [
    {
      titulo: "Fundamentos da linguagem",
      descricao:
        "A base sintática e semântica do Python: como o interpretador lê o código, os tipos primitivos, variáveis, operadores e as estruturas de controle de fluxo.",
      nivel: "FUNDAMENTOS",
      ordem: 0,
      modulos: [
        {
          titulo: "Sintaxe, variáveis e tipos primitivos",
          descricao:
            "Como o Python organiza um programa (indentação, comentários, expressões), o que é uma variável na prática (um nome apontando para um objeto) e os tipos primitivos: int, float, str, bool e None.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTRODUTORIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue prever o tipo resultante de uma expressão que mistura int, float e str.",
            "Consegue explicar por que Python usa indentação em vez de chaves para delimitar blocos.",
            "Consegue diferenciar atribuição de comparação e explicar por que \"=\" e \"==\" fazem coisas diferentes.",
            "Consegue nomear variáveis seguindo as convenções da comunidade Python (snake_case, nomes descritivos).",
          ],
          preRequisitos: [],
          errosComuns: [
            "Confundir \"=\" (atribuição) com \"==\" (comparação de igualdade) dentro de condicionais.",
            "Achar que dividir dois inteiros com \"/\" sempre devolve um inteiro (em Python 3 devolve float).",
            "Misturar tabulação e espaços na indentação, causando erro de sintaxe difícil de enxergar.",
            "Achar que uma string pode ser alterada no lugar, como se fosse mutável.",
          ],
          criterioDominio:
            "A pessoa escreve um pequeno script do zero, sem consultar referência, que declara variáveis dos quatro tipos primitivos, faz conversões entre eles e imprime o resultado corretamente formatado.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Interpretador", definicao: "Programa que lê e executa o código Python linha a linha, em vez de compilar tudo antes para código de máquina." },
            { termo: "Tipagem dinâmica", definicao: "O tipo de uma variável é determinado em tempo de execução, pelo valor que ela guarda no momento, não declarado antecipadamente." },
            { termo: "Imutabilidade", definicao: "Propriedade de um objeto cujo conteúdo não pode ser alterado depois de criado (strings, tuplas e números são imutáveis em Python)." },
            { termo: "Coerção de tipo", definicao: "Conversão automática ou explícita de um valor de um tipo para outro, como int(\"10\") transformando texto em número." },
          ],
          topicos: [
            { titulo: "Como o Python executa um script", descricao: "O papel do interpretador, o que é bytecode e por que Python é chamado de linguagem interpretada." },
            { titulo: "Indentação e blocos de código", descricao: "Por que a indentação é sintaticamente significativa e como isso evita um tipo inteiro de erro comum em outras linguagens." },
            { titulo: "Variáveis como referências a objetos", descricao: "O modelo mental correto: uma variável não é uma caixa, é um rótulo apontando para um objeto na memória." },
            { titulo: "Tipos primitivos: int, float, str, bool, None", descricao: "As diferenças práticas entre cada tipo e quando usar cada um." },
            { titulo: "Operadores aritméticos, de comparação e lógicos", descricao: "Precedência de operadores e as pegadinhas mais comuns ao combiná-los." },
            { titulo: "Conversão entre tipos (casting)", descricao: "Quando e como usar int(), float(), str() e bool(), e o que acontece quando a conversão falha." },
          ],
        },
        {
          titulo: "Estruturas de controle de fluxo",
          descricao:
            "Como fazer o programa tomar decisões (if/elif/else) e repetir ações (for, while), incluindo controle fino do fluxo dentro de laços.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue escolher entre for e while para um problema novo, justificando a escolha.",
            "Consegue reescrever uma cadeia de if/elif como uma estrutura mais simples quando fizer sentido.",
            "Consegue usar break, continue e else de laço para controlar a repetição sem variáveis de estado extras.",
            "Consegue identificar e corrigir um laço infinito num trecho de código dado.",
          ],
          preRequisitos: ["Sintaxe, variáveis e tipos primitivos"],
          errosComuns: [
            "Esquecer de atualizar a variável de controle num while, criando um laço infinito.",
            "Usar for quando o número de repetições depende de uma condição que só se sabe em tempo de execução.",
            "Não entender que o bloco else de um for/while roda quando o laço termina sem break.",
            "Empilhar if/elif quando um dicionário de despacho seria mais claro.",
          ],
          criterioDominio:
            "A pessoa resolve um problema que exige decisão e repetição combinadas (por exemplo, validar uma lista de entradas até encontrar uma válida) sem ajuda externa.",
          tiposExercicio: ["PRATICA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Laço (loop)", definicao: "Estrutura que repete um bloco de código enquanto uma condição for verdadeira ou para cada item de uma sequência." },
            { termo: "Curto-circuito lógico", definicao: "Comportamento de \"and\"/\"or\" de parar de avaliar assim que o resultado já está decidido." },
            { termo: "Iterável", definicao: "Qualquer objeto que pode ser percorrido item a item, como listas, strings e ranges." },
          ],
          topicos: [
            { titulo: "Condicionais: if, elif, else", descricao: "Estruturação de decisões e o problema do aninhamento excessivo." },
            { titulo: "Expressões condicionais (operador ternário)", descricao: "Quando um if em uma linha deixa o código mais claro, e quando deixa mais confuso." },
            { titulo: "O laço for e a função range", descricao: "Percorrendo sequências e números com for, e as armadilhas de range(start, stop, step)." },
            { titulo: "O laço while e condições de parada", descricao: "Quando usar while em vez de for, e como garantir que o laço termine." },
            { titulo: "break, continue e o else do laço", descricao: "Controle fino de fluxo dentro de repetições." },
            { titulo: "Laços aninhados", descricao: "Custo e legibilidade de um laço dentro do outro, e alternativas quando fica complexo demais." },
          ],
        },
        {
          titulo: "Entrada, saída e formatação de texto",
          descricao:
            "Como o programa conversa com quem usa: ler entrada do teclado, formatar texto de saída de forma legível e trabalhar com strings no nível necessário para isso.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 180,
          objetivosAprendizagem: [
            "Consegue ler entrada do usuário e validar que ela está no formato esperado antes de usar.",
            "Consegue formatar uma string com f-strings incluindo casas decimais e alinhamento.",
            "Consegue explicar a diferença entre print() para depuração e uma mensagem pensada para quem usa o programa.",
          ],
          preRequisitos: ["Estruturas de controle de fluxo"],
          errosComuns: [
            "Esquecer que input() sempre devolve uma string, mesmo quando a pessoa digita um número.",
            "Concatenar tipos diferentes com + em vez de converter ou usar f-string.",
            "Não validar a entrada do usuário antes de convertê-la, causando um erro não tratado.",
          ],
          criterioDominio:
            "A pessoa escreve um programa que pede dados ao usuário, valida o formato, e imprime um resultado formatado de forma clara, tratando entradas inválidas sem quebrar.",
          tiposExercicio: ["PRATICA", "QUESTAO"],
          glossario: [
            { termo: "f-string", definicao: "Sintaxe f\"texto {variavel}\" para inserir valores dentro de uma string de forma legível." },
            { termo: "Sanitização de entrada", definicao: "Processo de verificar e limpar dados vindos de fora antes de usá-los no programa." },
            { termo: "Caminho feliz", definicao: "O fluxo de execução esperado quando tudo dá certo, sem erros ou entradas inválidas." },
          ],
          topicos: [
            { titulo: "Lendo entrada com input()", descricao: "Comportamento da função e por que o retorno é sempre string." },
            { titulo: "Formatação com f-strings", descricao: "Interpolação de variáveis, expressões e formatação numérica dentro de f-strings." },
            { titulo: "Métodos de string úteis", descricao: "strip, split, join, upper/lower e replace no dia a dia." },
            { titulo: "Validação simples de entrada", descricao: "Como checar se uma entrada pode ser convertida antes de tentar converter." },
            { titulo: "Boas práticas de mensagens ao usuário", descricao: "Diferença entre mensagem de depuração e mensagem pensada para quem vai usar o programa." },
          ],
        },
        {
          titulo: "Tratamento de erros e depuração",
          descricao:
            "Como ler uma mensagem de erro do Python, entender o que ela está dizendo, e como usar exceções para lidar com situações inesperadas sem quebrar o programa.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue ler um traceback e identificar em qual linha e por qual motivo o erro aconteceu.",
            "Consegue decidir quando usar try/except e quando é melhor deixar o erro estourar.",
            "Consegue capturar um tipo específico de exceção em vez de usar um except genérico.",
            "Consegue usar um depurador (ou prints estratégicos) para isolar a causa de um comportamento errado.",
          ],
          preRequisitos: ["Entrada, saída e formatação de texto"],
          errosComuns: [
            "Usar \"except:\" sem especificar o tipo de erro, escondendo bugs que deveriam quebrar o programa.",
            "Colocar código demais dentro do bloco try, dificultando saber o que realmente pode falhar.",
            "Ignorar a mensagem de erro em vez de ler o traceback de baixo para cima.",
          ],
          criterioDominio:
            "Dado um programa com um bug introduzido de propósito, a pessoa consegue localizar a causa usando o traceback e/ou um depurador, e propor a correção.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Exceção", definicao: "Objeto que representa um erro ocorrido durante a execução, que pode ser capturado e tratado." },
            { termo: "Traceback", definicao: "O relatório que o Python imprime mostrando a cadeia de chamadas até o ponto onde o erro aconteceu." },
            { termo: "Depurador (debugger)", definicao: "Ferramenta que permite pausar a execução do programa e inspecionar o estado das variáveis." },
          ],
          topicos: [
            { titulo: "Lendo um traceback", descricao: "Como interpretar a pilha de chamadas e encontrar a linha real do problema." },
            { titulo: "try, except, else e finally", descricao: "O papel de cada bloco e quando usar cada um." },
            { titulo: "Tipos de exceção mais comuns", descricao: "ValueError, TypeError, KeyError, IndexError e ZeroDivisionError na prática." },
            { titulo: "Levantando exceções com raise", descricao: "Quando é sua responsabilidade sinalizar que algo deu errado." },
            { titulo: "Depuração com print e com debugger", descricao: "Estratégias para isolar a causa de um bug." },
          ],
        },
      ],
    },
    {
      titulo: "Estruturas de dados e funções",
      descricao:
        "As coleções nativas do Python (listas, tuplas, dicionários, conjuntos), como organizar código em funções reutilizáveis, e o conceito de escopo.",
      nivel: "FUNDAMENTOS",
      ordem: 1,
      modulos: [
        {
          titulo: "Listas e tuplas",
          descricao:
            "As duas sequências mais usadas em Python: listas mutáveis e tuplas imutáveis, quando usar cada uma, e as operações mais comuns.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar por que uma lista é mutável e uma tupla não, e o impacto disso na prática.",
            "Consegue usar fatiamento (slicing) para extrair partes de uma sequência.",
            "Consegue escolher entre lista e tupla para um caso de uso dado, justificando.",
            "Consegue escrever uma list comprehension simples em vez de um laço com append.",
          ],
          preRequisitos: ["Estruturas de controle de fluxo"],
          errosComuns: [
            "Tentar alterar um item de uma tupla e não entender por que dá erro.",
            "Copiar uma lista com \"=\" achando que criou uma cópia independente, quando na verdade criou outra referência.",
            "Usar índice fixo em vez de fatiamento quando o objetivo é pegar um pedaço da sequência.",
          ],
          criterioDominio:
            "A pessoa resolve um problema que envolve filtrar, transformar e reordenar uma lista de dados, escolhendo entre laço tradicional e list comprehension de forma consciente.",
          tiposExercicio: ["PRATICA", "QUESTAO", "FLASHCARD"],
          glossario: [
            { termo: "Mutabilidade", definicao: "Capacidade de um objeto ter seu conteúdo alterado depois de criado, sem virar um objeto novo." },
            { termo: "Fatiamento (slicing)", definicao: "Sintaxe sequencia[inicio:fim:passo] para extrair uma parte de uma sequência." },
            { termo: "List comprehension", definicao: "Sintaxe compacta para criar uma lista nova a partir de outra, aplicando uma transformação e/ou filtro." },
          ],
          topicos: [
            { titulo: "Criando e indexando listas", descricao: "Índices positivos, negativos, e o erro de índice fora do intervalo." },
            { titulo: "Métodos de lista: append, insert, remove, pop, sort", descricao: "O que cada método faz e se ele altera a lista original ou devolve uma nova." },
            { titulo: "Fatiamento de sequências", descricao: "Sintaxe de slicing e casos de uso comuns, como inverter uma lista." },
            { titulo: "Tuplas e por que a imutabilidade importa", descricao: "Casos de uso típicos de tupla, como retorno múltiplo de função." },
            { titulo: "List comprehensions", descricao: "Sintaxe, quando usar e quando um laço tradicional é mais legível." },
            { titulo: "Cópia rasa vs. cópia independente", descricao: "A diferença entre atribuir, copiar com [:] e copiar com copy.deepcopy." },
          ],
        },
        {
          titulo: "Dicionários e conjuntos",
          descricao:
            "Estruturas de chave-valor (dict) e de elementos únicos (set): como armazenar e buscar dados de forma eficiente sem depender de posição.",
          nivelCognitivo: "APLICAR",
          dificuldade: "BASICO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue decidir quando um dicionário é mais adequado que uma lista para representar um dado.",
            "Consegue explicar por que buscar uma chave em um dicionário é mais rápido que buscar um valor em uma lista.",
            "Consegue usar um conjunto para remover duplicatas e fazer operações de interseção/união.",
            "Consegue iterar sobre chaves, valores e pares de um dicionário corretamente.",
          ],
          preRequisitos: ["Listas e tuplas"],
          errosComuns: [
            "Tentar acessar uma chave inexistente com colchetes em vez de usar .get() e causar um KeyError inesperado.",
            "Usar uma lista quando o problema pede naturalmente uma busca por chave.",
            "Achar que dicionários eram desordenados (isso mudou a partir do Python 3.7, mas a suposição errada persiste).",
          ],
          criterioDominio:
            "A pessoa modela um problema real (por exemplo, um cadastro simples) usando dicionários e/ou conjuntos de forma apropriada, sem recorrer a listas de listas.",
          tiposExercicio: ["PRATICA", "QUESTAO"],
          glossario: [
            { termo: "Chave-valor", definicao: "Modelo de armazenamento onde cada valor é acessado por uma chave única, não por posição." },
            { termo: "Hashable", definicao: "Propriedade de um objeto que permite usá-lo como chave de dicionário ou elemento de conjunto." },
            { termo: "Complexidade O(1)", definicao: "Notação que indica que uma operação (como buscar uma chave) leva tempo praticamente constante, independente do tamanho da coleção." },
          ],
          topicos: [
            { titulo: "Criando e acessando dicionários", descricao: "Sintaxe básica, acesso com colchetes e diferença para .get()." },
            { titulo: "Métodos de dicionário: keys, values, items, update", descricao: "Como percorrer e modificar um dicionário de forma idiomática." },
            { titulo: "Dict comprehensions", descricao: "Criando dicionários novos a partir de outra coleção." },
            { titulo: "Conjuntos (set) e operações de conjunto", descricao: "União, interseção, diferença, e remoção de duplicatas." },
            { titulo: "Quando usar dict, list ou set", descricao: "Critérios práticos de escolha entre as três estruturas." },
          ],
        },
        {
          titulo: "Funções e escopo",
          descricao:
            "Como organizar código em funções reutilizáveis, parâmetros e argumentos, valores de retorno, e as regras de escopo que determinam onde uma variável existe.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 300,
          objetivosAprendizagem: [
            "Consegue escrever uma função com parâmetros posicionais, nomeados e valores padrão.",
            "Consegue explicar a diferença entre escopo local e global, e por que modificar uma variável global de dentro de uma função exige a palavra-chave global.",
            "Consegue identificar quando um parâmetro mutável como valor padrão vai causar um bug.",
            "Consegue dividir um script longo em funções menores com responsabilidade única.",
          ],
          preRequisitos: ["Dicionários e conjuntos"],
          errosComuns: [
            "Usar uma lista vazia como valor padrão de parâmetro e ser surpreendido por ela \"lembrar\" chamadas anteriores.",
            "Escrever uma função que faz coisas demais, dificultando testar e reaproveitar.",
            "Confundir return com print dentro de uma função.",
          ],
          criterioDominio:
            "A pessoa refatora um script longo e repetitivo em um conjunto de funções pequenas, cada uma com uma responsabilidade clara e testável isoladamente.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Escopo", definicao: "A região do código onde um nome de variável é visível e pode ser usado." },
            { termo: "Argumento vs. parâmetro", definicao: "Parâmetro é o nome definido na função; argumento é o valor concreto passado na chamada." },
            { termo: "Efeito colateral", definicao: "Qualquer mudança que uma função faz fora do seu próprio escopo, como alterar uma variável global ou um objeto mutável recebido." },
          ],
          topicos: [
            { titulo: "Definindo funções com def", descricao: "Sintaxe, docstring e a diferença entre não retornar nada e retornar None." },
            { titulo: "Parâmetros posicionais, nomeados e valores padrão", descricao: "Flexibilidade na assinatura de uma função e a armadilha do valor padrão mutável." },
            { titulo: "*args e **kwargs", descricao: "Como aceitar um número variável de argumentos." },
            { titulo: "Escopo local, global e a palavra-chave global", descricao: "Como o Python decide onde procurar um nome." },
            { titulo: "Funções como cidadãs de primeira classe", descricao: "Passar funções como argumento e retornar funções de dentro de outras." },
            { titulo: "Dividindo um programa em funções coesas", descricao: "Critérios práticos para decidir onde separar uma função." },
          ],
        },
        {
          titulo: "Recursão e módulos",
          descricao:
            "Funções que chamam a si mesmas, o custo e os casos de uso da recursão, e como organizar código em múltiplos arquivos usando módulos e pacotes.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue identificar o caso base e o caso recursivo de um problema.",
            "Consegue explicar por que uma recursão sem caso base causa estouro de pilha.",
            "Consegue decidir entre uma solução recursiva e uma iterativa para o mesmo problema, considerando legibilidade e custo.",
            "Consegue organizar um projeto pequeno em múltiplos arquivos usando import.",
          ],
          preRequisitos: ["Funções e escopo"],
          errosComuns: [
            "Esquecer o caso base e causar recursão infinita.",
            "Usar recursão para um problema que uma iteração simples resolveria com mais clareza e menos custo.",
            "Confundir import module com from module import nome e os efeitos disso no namespace.",
          ],
          criterioDominio:
            "A pessoa resolve pelo menos dois problemas clássicos de recursão (por exemplo, fatorial e busca em estrutura aninhada) explicando o caso base e o caso recursivo de cada um.",
          tiposExercicio: ["PRATICA", "QUESTAO", "LEITURA"],
          glossario: [
            { termo: "Caso base", definicao: "Condição que interrompe a recursão, evitando chamadas infinitas." },
            { termo: "Pilha de chamadas", definicao: "Estrutura que guarda o estado de cada chamada de função pendente; uma recursão profunda demais estoura essa pilha." },
            { termo: "Módulo", definicao: "Um arquivo Python (.py) cujas definições podem ser importadas em outro arquivo." },
            { termo: "Pacote", definicao: "Uma pasta com múltiplos módulos organizados, geralmente contendo um arquivo __init__.py." },
          ],
          topicos: [
            { titulo: "O que é recursão e caso base", descricao: "Estrutura de uma função recursiva e por que o caso base é obrigatório." },
            { titulo: "Recursão vs. iteração", descricao: "Trade-offs de legibilidade, custo de memória e limite de profundidade." },
            { titulo: "Organizando código em módulos", descricao: "Sintaxe de import e o que acontece quando um módulo é importado." },
            { titulo: "Pacotes e __init__.py", descricao: "Como agrupar módulos relacionados em um pacote." },
            { titulo: "O bloco if __name__ == \"__main__\"", descricao: "Por que ele existe e o que muda quando um arquivo é executado vs. importado." },
          ],
        },
      ],
    },
    {
      titulo: "Programação orientada a objetos",
      descricao:
        "Modelar problemas usando classes e objetos: encapsulamento, herança, polimorfismo, e quando (e quando não) usar orientação a objetos em Python.",
      nivel: "INTERMEDIARIO",
      ordem: 2,
      modulos: [
        {
          titulo: "Classes, objetos e atributos",
          descricao:
            "O vocabulário básico da orientação a objetos: o que é uma classe, o que é uma instância, atributos de instância e de classe, e o método __init__.",
          nivelCognitivo: "ENTENDER",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar a diferença entre uma classe e uma instância dessa classe.",
            "Consegue explicar por que self precisa ser o primeiro parâmetro de um método de instância.",
            "Consegue diferenciar atributo de instância de atributo de classe e prever bugs causados por confundir os dois.",
            "Consegue modelar uma entidade simples do mundo real como uma classe com atributos e métodos coerentes.",
          ],
          preRequisitos: ["Recursão e módulos"],
          errosComuns: [
            "Usar um atributo de classe mutável (como uma lista) achando que cada instância tem a sua própria cópia.",
            "Esquecer de incluir self nos métodos e receber um erro de argumento.",
            "Colocar lógica demais dentro de __init__ que deveria estar em um método separado.",
          ],
          criterioDominio:
            "A pessoa modela duas ou três classes relacionadas para um domínio simples (por exemplo, uma biblioteca com Livro e Usuario), com atributos e métodos coerentes com o domínio.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Classe", definicao: "O molde que define quais atributos e comportamentos os objetos desse tipo terão." },
            { termo: "Instância", definicao: "Um objeto concreto criado a partir de uma classe." },
            { termo: "self", definicao: "Referência à própria instância dentro de um método, usada para acessar seus atributos." },
            { termo: "Atributo de classe", definicao: "Um valor compartilhado por todas as instâncias da classe, diferente de um atributo de instância." },
          ],
          topicos: [
            { titulo: "Definindo uma classe com class", descricao: "Sintaxe básica e a convenção de nomes em CamelCase." },
            { titulo: "O método __init__ e o parâmetro self", descricao: "Como uma instância é inicializada e por que self é explícito em Python." },
            { titulo: "Atributos de instância vs. atributos de classe", descricao: "Onde cada um vive e o bug clássico do atributo de classe mutável." },
            { titulo: "Métodos de instância", descricao: "Como definir comportamento que opera sobre os dados de uma instância específica." },
            { titulo: "Métodos especiais: __str__ e __repr__", descricao: "Como controlar a representação textual de um objeto." },
          ],
        },
        {
          titulo: "Herança e polimorfismo",
          descricao:
            "Como reaproveitar e especializar comportamento entre classes relacionadas, e como o Python decide qual método chamar quando várias classes definem o mesmo nome.",
          nivelCognitivo: "ANALISAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 270,
          objetivosAprendizagem: [
            "Consegue criar uma subclasse que estende e especializa uma classe base com super().__init__.",
            "Consegue explicar o que é polimorfismo com um exemplo próprio, não decorado.",
            "Consegue decidir quando herança é a ferramenta certa e quando composição seria melhor.",
            "Consegue prever o resultado de uma chamada de método quando há sobrescrita em uma hierarquia de classes.",
          ],
          preRequisitos: ["Classes, objetos e atributos"],
          errosComuns: [
            "Usar herança para reaproveitar código quando as classes não têm uma relação \"é um tipo de\" de verdade.",
            "Esquecer de chamar super().__init__() e perder a inicialização da classe base.",
            "Criar hierarquias de herança profundas demais, difíceis de entender e manter.",
          ],
          criterioDominio:
            "A pessoa estende as classes do módulo anterior com pelo menos uma subclasse que sobrescreve um método, demonstrando polimorfismo funcionando na prática.",
          tiposExercicio: ["PRATICA", "QUESTAO", "PROJETO"],
          glossario: [
            { termo: "Herança", definicao: "Mecanismo pelo qual uma classe (subclasse) reaproveita atributos e métodos de outra (superclasse)." },
            { termo: "Polimorfismo", definicao: "Capacidade de objetos de tipos diferentes responderem à mesma chamada de método de formas diferentes." },
            { termo: "Composição", definicao: "Alternativa à herança onde uma classe contém instâncias de outra em vez de herdar dela." },
            { termo: "Sobrescrita (override)", definicao: "Redefinir, na subclasse, um método já existente na superclasse." },
          ],
          topicos: [
            { titulo: "Criando subclasses", descricao: "Sintaxe de herança e a função super()." },
            { titulo: "Sobrescrevendo métodos", descricao: "Como e por que redefinir o comportamento herdado." },
            { titulo: "Polimorfismo na prática", descricao: "Como o mesmo código chama comportamentos diferentes dependendo do tipo real do objeto." },
            { titulo: "Herança múltipla e MRO", descricao: "Como o Python resolve qual método usar quando há mais de uma superclasse." },
            { titulo: "Herança vs. composição", descricao: "Critérios para escolher entre as duas abordagens." },
          ],
        },
        {
          titulo: "Encapsulamento e propriedades",
          descricao:
            "Convenções de visibilidade em Python (não existe \"privado\" de verdade), o uso de _ e __, e como usar @property para controlar acesso a atributos.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue explicar por que Python não tem atributos verdadeiramente privados, só convenções.",
            "Consegue usar @property para validar um valor antes de atribuí-lo a um atributo.",
            "Consegue decidir quando vale a pena usar uma property em vez de um atributo público simples.",
          ],
          preRequisitos: ["Herança e polimorfismo"],
          errosComuns: [
            "Achar que um atributo com __ é inacessível de fora da classe (é só um name mangling, não uma proteção real).",
            "Criar propriedades para todo atributo sem necessidade, adicionando complexidade sem benefício.",
            "Esquecer do decorator @nome.setter e não conseguir atribuir valor à property.",
          ],
          criterioDominio:
            "A pessoa adiciona validação a um atributo de uma das classes já criadas usando @property, rejeitando valores inválidos com uma exceção clara.",
          tiposExercicio: ["PRATICA", "QUESTAO"],
          glossario: [
            { termo: "Name mangling", definicao: "Mecanismo do Python que renomeia internamente atributos com __ para dificultar (não impedir) acesso externo acidental." },
            { termo: "Property", definicao: "Mecanismo que permite que o acesso a um atributo pareça direto, mas na verdade execute código (getter/setter)." },
            { termo: "Getter/setter", definicao: "Métodos convencionais para ler e alterar um atributo de forma controlada, em vez de acesso direto." },
          ],
          topicos: [
            { titulo: "Convenções _protegido e __privado", descricao: "O que cada convenção sinaliza e o que de fato o Python impõe." },
            { titulo: "O decorator @property", descricao: "Transformando um método em um atributo de leitura controlada." },
            { titulo: "Setters e validação com @nome.setter", descricao: "Impedindo que um objeto entre em um estado inválido." },
            { titulo: "Quando NÃO usar property", descricao: "Casos em que um atributo público simples é a escolha mais clara." },
            { titulo: "Atributos somente leitura", descricao: "Como expor um valor calculado sem permitir atribuição direta." },
          ],
        },
        {
          titulo: "Classes abstratas e protocolos",
          descricao:
            "Como definir um contrato que várias classes devem seguir, usando classes abstratas (ABC) e o conceito de \"duck typing\" tão característico de Python.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 210,
          objetivosAprendizagem: [
            "Consegue explicar \"duck typing\" com um exemplo e dizer por que Python valoriza esse estilo.",
            "Consegue criar uma classe abstrata com abc.ABC que obriga subclasses a implementar um método.",
            "Consegue avaliar quando vale a pena formalizar um contrato com classe abstrata em vez de confiar em duck typing.",
          ],
          preRequisitos: ["Encapsulamento e propriedades"],
          errosComuns: [
            "Tentar instanciar diretamente uma classe abstrata e não entender o erro.",
            "Usar herança múltipla de classes abstratas sem entender a ordem de resolução de métodos.",
            "Superusar abstração formal em projetos pequenos onde duck typing já resolveria com menos código.",
          ],
          criterioDominio:
            "A pessoa define uma classe abstrata com pelo menos um método obrigatório e implementa duas subclasses concretas diferentes que cumprem esse contrato.",
          tiposExercicio: ["PRATICA", "LEITURA", "QUESTAO"],
          glossario: [
            { termo: "Duck typing", definicao: "Filosofia de \"se anda como pato e grasna como pato, é um pato\": o que importa é o comportamento do objeto, não sua classe declarada." },
            { termo: "Classe abstrata", definicao: "Classe que não pode ser instanciada diretamente e que define métodos que as subclasses são obrigadas a implementar." },
            { termo: "Interface implícita", definicao: "Contrato que um objeto cumpre por ter os métodos certos, sem precisar declarar formalmente que o segue." },
          ],
          topicos: [
            { titulo: "Duck typing em Python", descricao: "Como o Python decide se um objeto \"serve\" para um uso, sem checagem de tipo explícita." },
            { titulo: "O módulo abc e classes abstratas", descricao: "Como impedir a instanciação direta e forçar implementação de métodos." },
            { titulo: "Métodos abstratos com @abstractmethod", descricao: "Sintaxe e comportamento quando uma subclasse não implementa o método exigido." },
            { titulo: "Protocolos e typing.Protocol", descricao: "Uma forma mais leve de expressar contratos, compatível com duck typing." },
            { titulo: "Quando formalizar um contrato vale a pena", descricao: "Critérios de decisão entre abstração formal e informal." },
          ],
        },
      ],
    },
    {
      titulo: "Ecossistema, dados e projetos reais",
      descricao:
        "Sair do script isolado para um projeto de verdade: ambiente virtual, dependências, manipulação de arquivos e dados, testes automatizados e os fundamentos que aparecem em qualquer vaga de programação.",
      nivel: "AVANCADO",
      ordem: 3,
      modulos: [
        {
          titulo: "Ambiente virtual e gerenciamento de dependências",
          descricao:
            "Por que cada projeto Python deveria ter seu próprio ambiente isolado, e como instalar e registrar as dependências de um projeto.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 180,
          objetivosAprendizagem: [
            "Consegue explicar por que instalar tudo globalmente causa conflitos entre projetos diferentes.",
            "Consegue criar e ativar um ambiente virtual e instalar uma dependência nele.",
            "Consegue gerar e usar um arquivo de dependências para reproduzir o ambiente em outra máquina.",
          ],
          preRequisitos: ["Classes abstratas e protocolos"],
          errosComuns: [
            "Instalar pacotes globalmente e ser surpreendido por conflitos de versão entre projetos diferentes.",
            "Esquecer de ativar o ambiente virtual antes de instalar uma dependência.",
            "Não versionar o arquivo de dependências, tornando o projeto impossível de reproduzir em outra máquina.",
          ],
          criterioDominio:
            "A pessoa cria um ambiente virtual do zero para um projeto novo, instala pelo menos uma biblioteca externa nele, e gera um arquivo de dependências reproduzível.",
          tiposExercicio: ["PRATICA", "LEITURA"],
          glossario: [
            { termo: "Ambiente virtual", definicao: "Uma instalação isolada do Python e suas bibliotecas, separada da instalação global do sistema." },
            { termo: "Dependência", definicao: "Uma biblioteca externa da qual o projeto precisa para funcionar." },
            { termo: "pip", definicao: "O gerenciador de pacotes padrão do Python, usado para instalar bibliotecas." },
          ],
          topicos: [
            { titulo: "Por que isolar dependências por projeto", descricao: "O problema que ambientes virtuais resolvem." },
            { titulo: "Criando e ativando um ambiente virtual", descricao: "Uso do módulo venv na prática." },
            { titulo: "Instalando pacotes com pip", descricao: "Sintaxe básica e onde os pacotes são instalados." },
            { titulo: "Arquivo de dependências (requirements)", descricao: "Como gerar e usar um arquivo que reproduz o ambiente em outra máquina." },
            { titulo: "Diferença entre dependência de produção e de desenvolvimento", descricao: "Por que ferramentas como pytest não deveriam ir para o mesmo lugar que as dependências que o programa precisa para rodar." },
          ],
        },
        {
          titulo: "Arquivos, JSON e dados estruturados",
          descricao:
            "Ler e escrever arquivos de texto, trabalhar com o formato JSON (o mais comum para troca de dados) e organizar dados estruturados no dia a dia de um programa.",
          nivelCognitivo: "APLICAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue ler e escrever um arquivo de texto usando o gerenciador de contexto with.",
            "Consegue converter uma estrutura Python para JSON e vice-versa.",
            "Consegue explicar por que with é preferível a abrir e fechar um arquivo manualmente.",
          ],
          preRequisitos: ["Ambiente virtual e gerenciamento de dependências"],
          errosComuns: [
            "Esquecer de fechar um arquivo aberto manualmente, causando vazamento de recurso.",
            "Tentar serializar um objeto Python arbitrário para JSON sem que ele seja um tipo suportado.",
            "Não tratar o erro de arquivo inexistente ao tentar abri-lo para leitura.",
          ],
          criterioDominio:
            "A pessoa escreve um programa que lê dados de um arquivo JSON, transforma esses dados, e salva o resultado de volta em outro arquivo, tratando o caso do arquivo não existir.",
          tiposExercicio: ["PRATICA", "PROJETO", "QUESTAO"],
          glossario: [
            { termo: "Gerenciador de contexto (with)", definicao: "Construção que garante que um recurso (como um arquivo) seja liberado corretamente mesmo se ocorrer um erro." },
            { termo: "Serialização", definicao: "Processo de converter uma estrutura de dados em memória para um formato que pode ser salvo ou transmitido, como JSON." },
            { termo: "Desserialização", definicao: "O processo inverso: transformar um formato salvo (como JSON) de volta em estrutura de dados Python." },
          ],
          topicos: [
            { titulo: "Abrindo arquivos com with open()", descricao: "Modos de leitura e escrita, e por que usar gerenciador de contexto." },
            { titulo: "Lendo e escrevendo texto linha a linha", descricao: "Padrões comuns de leitura de arquivos grandes." },
            { titulo: "O módulo json: dumps, loads, dump, load", descricao: "Convertendo entre estrutura Python e JSON." },
            { titulo: "Tratando arquivos que não existem", descricao: "Combinando try/except com abertura de arquivo." },
            { titulo: "Trabalhando com CSV", descricao: "Uso básico do módulo csv para dados tabulares simples." },
          ],
        },
        {
          titulo: "Testes automatizados",
          descricao:
            "Por que testar código automaticamente em vez de só rodar manualmente, e como escrever testes simples com pytest.",
          nivelCognitivo: "AVALIAR",
          dificuldade: "INTERMEDIARIO",
          cargaHorariaEstimadaMinutos: 240,
          objetivosAprendizagem: [
            "Consegue explicar o que diferencia um teste automatizado de simplesmente rodar o programa e olhar a saída.",
            "Consegue escrever um teste unitário simples com pytest para uma função pura.",
            "Consegue avaliar se uma função está fácil ou difícil de testar, e por quê.",
          ],
          preRequisitos: ["Arquivos, JSON e dados estruturados"],
          errosComuns: [
            "Escrever testes que dependem da ordem de execução de outros testes.",
            "Testar detalhes de implementação em vez do comportamento observável da função.",
            "Não testar casos de borda (entrada vazia, valores negativos, etc.), só o caminho feliz.",
          ],
          criterioDominio:
            "A pessoa escreve uma suíte de testes com pytest cobrindo o caminho feliz e pelo menos dois casos de borda para uma função do projeto que vem construindo.",
          tiposExercicio: ["PRATICA", "PROJETO", "LEITURA"],
          glossario: [
            { termo: "Teste unitário", definicao: "Teste automatizado que verifica o comportamento de uma unidade pequena de código, geralmente uma função." },
            { termo: "Caso de borda", definicao: "Uma entrada nos limites do esperado (vazia, negativa, muito grande) que frequentemente revela bugs." },
            { termo: "Asserção (assert)", definicao: "Instrução que verifica se uma condição é verdadeira, falhando o teste se não for." },
          ],
          topicos: [
            { titulo: "Por que testes automatizados importam", descricao: "O custo de não ter testes conforme um projeto cresce." },
            { titulo: "Escrevendo um teste simples com pytest", descricao: "Convenções de nomes de arquivo e função que o pytest reconhece." },
            { titulo: "Testando casos de borda", descricao: "Como pensar em entradas que quebram a implementação ingênua." },
            { titulo: "Fixtures básicas", descricao: "Reaproveitando preparação de dados entre vários testes." },
            { titulo: "Rodando e interpretando o relatório de testes", descricao: "Lendo a saída do pytest para localizar falhas rapidamente." },
          ],
        },
        {
          titulo: "Projeto final integrador",
          descricao:
            "Consolidar tudo o que foi aprendido em um projeto real, do design inicial ao código testado e organizado em módulos.",
          nivelCognitivo: "CRIAR",
          dificuldade: "AVANCADO",
          cargaHorariaEstimadaMinutos: 480,
          objetivosAprendizagem: [
            "Consegue planejar a estrutura de um programa médio antes de escrever a primeira linha de código.",
            "Consegue integrar classes, tratamento de erros, manipulação de arquivos e testes em um único projeto coerente.",
            "Consegue documentar o próprio projeto de forma que outra pessoa consiga rodá-lo sem ajuda.",
          ],
          preRequisitos: ["Testes automatizados"],
          errosComuns: [
            "Começar a codificar sem nenhum planejamento da estrutura do programa.",
            "Deixar tudo em um único arquivo gigante em vez de separar por responsabilidade.",
            "Não escrever nenhum teste para o projeto final, revertendo ao hábito de só testar manualmente.",
          ],
          criterioDominio:
            "A pessoa entrega um projeto funcional (por exemplo, um gerenciador de tarefas com persistência em arquivo) organizado em módulos, com tratamento de erro, pelo menos um conjunto de testes automatizados, e um arquivo de instruções de uso.",
          tiposExercicio: ["PROJETO", "LEITURA"],
          glossario: [
            { termo: "Arquitetura de software", definicao: "A forma como um programa é dividido em partes e como essas partes se comunicam." },
            { termo: "Documentação de projeto (README)", definicao: "Texto que explica o que o projeto faz e como executá-lo, geralmente na raiz do repositório." },
            { termo: "Refatoração", definicao: "Reorganizar código existente para melhorar sua clareza ou estrutura, sem mudar o comportamento observável." },
          ],
          topicos: [
            { titulo: "Planejando a estrutura antes de codificar", descricao: "Quebrando o problema em módulos e responsabilidades antes de escrever código." },
            { titulo: "Escolhendo e definindo o escopo do projeto", descricao: "Critérios para um projeto nem trivial demais nem grande demais para o nível atual." },
            { titulo: "Integrando classes, arquivos e tratamento de erro", descricao: "Juntando as peças aprendidas nos módulos anteriores num só programa." },
            { titulo: "Escrevendo um README de uso", descricao: "O mínimo que um projeto precisa documentar para outra pessoa conseguir rodá-lo." },
            { titulo: "Revisão final e refatoração", descricao: "Revisando o próprio código com espírito crítico antes de considerar o projeto pronto." },
          ],
        },
      ],
    },
  ],
  projetosPraticos: [
    "Uma calculadora de linha de comando com tratamento de erro para entradas inválidas (fundamentos).",
    "Um jogo de forca ou de adivinhação de número, usando laços e condicionais (fundamentos).",
    "Uma agenda de contatos em memória usando listas e dicionários (estruturas de dados).",
    "Um sistema de biblioteca simples com classes Livro, Usuario e Emprestimo (orientação a objetos).",
    "Um conversor de unidades com validação de entrada e testes automatizados (ecossistema).",
    "Um gerenciador de tarefas com persistência em arquivo JSON, testado com pytest e organizado em módulos (projeto final).",
  ],
};

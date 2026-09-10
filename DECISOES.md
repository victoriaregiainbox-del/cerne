# Decisões do projeto — Cerne

Registro de toda decisão técnica e de produto tomada de forma autônoma, com o motivo. Atualizado conforme o projeto avança.

## Nome e marca

**Nome escolhido: Cerne.**

Opções consideradas:
1. **Cerne** — o núcleo denso e estrutural em volta do qual uma árvore cresce. Metáfora direta com o produto: a estrutura de estudo (eixos → módulos → tópicos) é o "cerne" da trilha, e o crescimento visível (progresso, XP, conquistas) é literalmente o crescimento em torno desse núcleo. Curto, sério, sem infantilização, não é uma palavra de uso comum em produtos de tecnologia no Brasil.
2. **Alicerce** — remete a fundação/construção de conhecimento, mas é uma palavra mais longa e menos versátil como nome de marca (fica estranho em variações como "Alicerce Pro").
3. **Trilha** — descreve bem o produto, mas é genérica demais e já usada por inúmeros produtos de educação e concursos no Brasil, o que gera confusão de marca.

Motivo da escolha: Cerne é curto, memorável, evita clichê motivacional, sustenta a metáfora de crescimento (Seção "Progresso e crescimento" do briefing) sem depender de emoji ou ícone infantil, e funciona bem tanto como nome de marca quanto como conceito recorrente na interface (ex.: "seu cerne de estudo", cor de cada trilha compõe o "anel de crescimento").

## Stack técnico

- **Next.js 16 (App Router) + TypeScript + React 19**, com Tailwind CSS v4. Mantido conforme sugestão do briefing — é a opção com melhor equilíbrio entre produtividade, SSR/streaming, rotas de API integradas e deploy simples (Vercel) para quem não é desenvolvedora.
- **Radix UI (primitives)** para os componentes acessíveis de base (diálogo, dropdown, abas, tooltip, checkbox, switch, progress, toast, select, accordion, popover). Radix não estiliza nada por padrão, o que é exatamente o que precisamos: toda a aparência sai dos design tokens do projeto (Seção 3), não do visual padrão de uma lib de componentes.
- **Ícones: lucide-react.** É um conjunto SVG coerente, com traço consistente e `currentColor` (herda a cor do texto, funciona nos dois temas) — atende à exigência de ícones exclusivamente em SVG de um conjunto coerente. Ícones que não existirem no conjunto (ex.: selos de conquista) serão desenhados à mão em SVG.
- **PostgreSQL + Prisma ORM.** Prisma foi escolhido em vez de Drizzle pela migração mais madura, pelo Prisma Studio (interface visual para eu, usuária não-técnica, inspecionar dados sem SQL) e pelo suporte direto do adaptador oficial do Auth.js.
- **Auth.js (NextAuth v5)** com `@auth/prisma-adapter`, dois provedores: Credentials (e-mail + senha, hash com bcrypt) e Google OAuth. Os escopos de Calendar e Drive são solicitados via consentimento incremental, numa tela de integrações separada — nunca no cadastro (exigido pelo briefing).
- **Validação: Zod** em toda fronteira de entrada — formulários, rotas de API e, principalmente, na saída do gerador de estrutura por IA (schema rígido, com `.parse()` rejeitando qualquer resposta fora do formato).
- **Repetição espaçada: `ts-fsrs`**, implementação de referência do algoritmo FSRS (Free Spaced Repetition Scheduler), superior ao SM-2 clássico por adaptar a curva de esquecimento por cartão em vez de usar fator fixo. Justifica a exigência do briefing ("implemente FSRS, ou SM-2 bem feito").
- **Gráficos: Recharts**, biblioteca leve baseada em SVG/D3, fácil de estilizar 100% com os tokens do projeto (cores por trilha, tipografia, tema claro/escuro) em vez do visual padrão da lib.
- **Geração de estrutura de estudo (o "motor de conteúdo"): abordagem híbrida (b + c do briefing).**
  - Biblioteca curada de currículos completos e revisados manualmente para os assuntos mais buscados (mínimo 6 no seed, incluindo Programação/Python e um concurso público brasileiro).
  - Para os demais assuntos, geração via API de modelo de linguagem (Anthropic Claude) com prompt de sistema rígido, saída estruturada em JSON validada por schema Zod, geração incremental por bloco (não a árvore inteira de uma vez) e cache agressivo por slug normalizado do assunto — assim o custo de IA só é pago uma vez por assunto/nível, não por usuária.
  - Todo resultado (curado ou gerado) passa pelo validador automático de profundidade antes de ser exibido (Seção 1 do briefing); se falhar, o portal regenera o bloco antes de mostrar.
- **Agendamento/jobs**: em vez de fila dedicada (BullMQ/Redis), optei por **Vercel Cron + tabela de jobs no Postgres** (`ScheduledJob`) para sincronização de calendário, notificações e relatório semanal. Motivo: manter a hospedagem no plano gratuito da Vercel sem exigir um serviço de Redis adicional, o que complicaria demais o passo a passo de publicação para uma pessoa não-técnica. A tabela de jobs guarda estado e tentativas, então o comportamento é equivalente a uma fila simples.
- **Hospedagem**: Vercel (aplicação) + Neon (Postgres gerenciado, plano gratuito, compatível com o adaptador serverless do Prisma). Ambos têm fluxo de criação de conta e deploy guiado, essencial para o passo a passo em português no fim do projeto.

## Modelagem de dados (resumo)

Ver `prisma/schema.prisma` para o modelo completo e comentado. Entidades principais:

- **User**, **Account**, **Session**, **VerificationToken** — modelo padrão do Auth.js, estendido com preferências (tema, idioma, fuso horário, notificações).
- **Track** (trilha) → **Axis** (eixo) → **Module** (módulo) → **Topic** (tópico), em árvore com `order` para arrastar-e-soltar. `Track` carrega a cor própria da matéria.
- **LearningObjective**, **Prerequisite** (auto-relação entre módulos), **Glossary** — campos ricos exigidos por módulo.
- **StudySession** — sessão de estudo com duração real, tipo de atividade, foco autoavaliado, nota.
- **ReviewCard** — estado FSRS (estabilidade, dificuldade, due date) vinculado a um tópico ou flashcard.
- **Deck** e **Flashcard** (frente/verso, cloze, imagem, código).
- **Question**, **Quiz** (simulado), **QuizAttempt**, **QuestionAttempt** — banco de questões e histórico de tentativas.
- **Note** (anotação rica vinculada a tópico) e **Material** (PDF/imagem/link vinculado a módulo).
- **Goal** (meta diária/semanal/mensal), **CalendarEvent** (espelho do Google Calendar, com `googleEventId` e status de sincronização), **ScheduledJob**.
- **Achievement**/**UserAchievement** (conquistas e XP) e **Notification**.

## Outras decisões de execução

- Commits pequenos e descritivos, em português, um por unidade de trabalho.
- `README.md` e `.env.example` completos, comentados, escritos para quem nunca configurou nada.
- Nenhum dado fictício ("Lorem ipsum", "Matéria 1") no produto final — todo conteúdo de exemplo/seed é real.

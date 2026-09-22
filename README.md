# Cerne — portal de estudos

O núcleo em volta do qual a sua rotina de estudos cresce: estrutura de estudo
profunda gerada a partir do que você quer aprender, cronograma, revisão
espaçada, flashcards, questões, anotações e o registro visível do seu
progresso.

Este repositório está sendo construído em fases. O andamento e o motivo de
cada decisão técnica ficam registrados em [`DECISOES.md`](./DECISOES.md).

## Stack

- Next.js 16 (App Router) + TypeScript + React 19 + Tailwind CSS v4
- PostgreSQL + Prisma ORM
- Auth.js (NextAuth v5): login por e-mail/senha e por conta Google
- Zod para validação, `ts-fsrs` para repetição espaçada, Recharts para gráficos

## Como rodar o projeto na sua máquina

Estas instruções assumem que você nunca configurou um projeto assim antes.

### 1. Instale o Node.js

Baixe e instale a versão LTS em [nodejs.org](https://nodejs.org). Depois de
instalar, feche e abra o terminal de novo.

### 2. Instale as dependências do projeto

Na pasta do projeto, rode:

```bash
npm install
```

### 3. Crie um banco de dados PostgreSQL gratuito (Supabase)

1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita.
2. Clique em "New project" (qualquer nome, ex.: "cerne") e escolha uma região
   próxima (ex.: São Paulo/`sa-east-1`).
3. Depois que o projeto terminar de criar, clique em "Connect" no topo da
   página. Você vai precisar de **duas** strings dali (guarde as duas, o
   próximo passo pede as duas):
   - **Transaction pooler** (porta 6543) → vai virar `DATABASE_URL`.
   - **Session pooler** (porta 5432) → vai virar `DIRECT_URL`.

   Não digite esses endereços de cabeça — o número depois de "aws-" muda por
   projeto, então sempre copie exatamente o que a tela "Connect" mostra.

### 4. Configure as variáveis de ambiente

1. Copie o arquivo `.env.example` e renomeie a cópia para `.env`.
2. Cole a string "Transaction pooler" em `DATABASE_URL` e acrescente
   `?pgbouncer=true` no final dela.
3. Cole a string "Session pooler" em `DIRECT_URL` (sem o `?pgbouncer=true`).
4. Nas duas, troque `[YOUR-PASSWORD]` pela senha do banco que você definiu ao
   criar o projeto (ou redefina em Project Settings → Database, se não
   lembrar mais).
5. Gere um valor aleatório para `AUTH_SECRET` rodando:

   ```bash
   npx auth secret
   ```

   Esse comando já escreve o valor certo no seu `.env`.
4. Gere também um valor para `GOOGLE_TOKEN_ENCRYPTION_KEY` e para
   `CRON_SECRET` (pode rodar `npx auth secret` de novo para cada um e colar
   o valor gerado).
5. Para testar o login com Google, siga "Como criar as credenciais do
   Google" abaixo. Sem isso, o login por e-mail e senha já funciona sozinho.

### 5. Crie as tabelas no banco

```bash
npx prisma migrate dev --name inicial
```

### 6. Rode o projeto

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### 7. Popule os currículos prontos (opcional, mas recomendado)

```bash
npx prisma db seed
```

Isso coloca no banco os currículos completos já revisados (Programação
com Python, concurso do Banco do Brasil, Inglês, Enfermagem, Direito
Constitucional e Marketing Digital), para o portal nunca começar vazio.

## Como criar as credenciais do login com Google

1. Acesse [console.cloud.google.com](https://console.cloud.google.com) e
   crie um novo projeto (ex.: "Cerne").
2. No menu lateral, vá em "APIs e serviços" > "Tela de consentimento OAuth".
   Escolha "Externo", preencha nome do app ("Cerne") e seu e-mail, e salve.
3. Ainda em "APIs e serviços", vá em "Credenciais" > "Criar credenciais" >
   "ID do cliente OAuth".
4. Tipo de aplicativo: "Aplicativo da Web".
5. Em "Origens JavaScript autorizadas", adicione:
   `http://localhost:3000`
6. Em "URIs de redirecionamento autorizados", adicione:
   `http://localhost:3000/api/auth/callback/google`
7. Copie o "ID do cliente" e a "Chave secreta do cliente" gerados e cole no
   `.env`, em `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`.

Quando o site for publicado (fase final do projeto), você repete esses
passos trocando `localhost:3000` pelo endereço real do site.

## Como ativar o Google Calendar (opcional)

O login com Google já funciona com as credenciais acima. Para também
sincronizar o calendário de estudos, é preciso ativar uma API extra no
mesmo projeto do Google Cloud:

1. No [console.cloud.google.com](https://console.cloud.google.com), com o
   projeto "Cerne" selecionado, vá em "APIs e serviços" > "Biblioteca".
2. Procure por "Google Calendar API" e clique em "Ativar".
3. (Só se você quiser testar o backup no Drive também) procure por
   "Google Drive API" e ative do mesmo jeito.
4. Nenhuma credencial nova precisa ser criada — o Cerne usa o mesmo
   `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` de cima, só pede permissões a
   mais na hora de conectar (você vê e aceita essas permissões na tela do
   próprio Google quando clicar em "Conectar conta do Google" dentro do
   Cerne, em Configurações).
5. Enquanto a "Tela de consentimento OAuth" do seu projeto estiver em modo
   de teste (o padrão), só contas de e-mail que você adicionar como
   "usuário de teste" conseguem conectar — adicione a sua em "Tela de
   consentimento OAuth" > "Usuários de teste".

## Como ativar o envio de arquivos (Vercel Blob)

A biblioteca de materiais permite enviar PDFs e imagens (além de links). Esses
arquivos ficam guardados no Vercel Blob — um armazenamento de arquivos do
mesmo Vercel que hospeda o site, então não precisa criar conta em mais um
lugar quando o site já estiver publicado. Enquanto isso, para testar na sua
máquina:

1. Acesse [vercel.com](https://vercel.com) e crie uma conta gratuita (dá para
   entrar direto com sua conta do Google).
2. No painel, clique em "Storage" no menu de cima.
3. Clique em "Create Database" e escolha "Blob".
4. Dê um nome (ex.: "cerne-arquivos") e confirme.
5. Depois de criado, o próprio Vercel mostra um valor chamado
   `BLOB_READ_WRITE_TOKEN`, pronto para copiar.
6. Cole esse valor no seu `.env`, na linha `BLOB_READ_WRITE_TOKEN`.
7. Pare o servidor (Ctrl+C) e rode `npm run dev` de novo.

Sem isso configurado, o Cerne continua funcionando normalmente — só o envio
de PDF/imagem na biblioteca de materiais fica indisponível (materiais do
tipo "link" não precisam disso).

## Como ativar a tradução inglês ↔ português

O recurso de tradução (balão ao passar o mouse nas anotações, tradução de
trechos selecionados e o tradutor embutido) usa dois serviços diferentes,
cada um no que faz melhor:

- **Palavra isolada** (o balão com tradução, classe gramatical e
  alternativas): usa a mesma `OPENAI_API_KEY` que você já configurou para o
  assistente de estudos — se ela já estiver no seu `.env`, não precisa fazer
  nada para essa parte.
- **Frase ou parágrafo selecionado**: usa a Google Cloud Translation, que
  precisa de uma chave própria. Passo a passo:

1. Acesse [console.cloud.google.com](https://console.cloud.google.com) e
   entre com uma conta Google (pode ser a mesma do login do Cerne).
2. Crie um projeto novo (menu do topo → "Novo projeto"). Dê um nome, ex.:
   "cerne-traducao".
3. No campo de busca do topo, digite "Cloud Translation API", abra o
   resultado e clique em "Ativar" (a primeira vez pode pedir para vincular
   uma forma de pagamento — não tem cobrança automática além do que você
   usar, e a Google dá um crédito de uso gratuito para contas novas).
4. No menu à esquerda, vá em "APIs e serviços" → "Credenciais".
5. Clique em "Criar credenciais" → "Chave de API". Copie o valor gerado.
6. (Recomendado) Clique em "Restringir chave" e, em "Restrições de API",
   marque só "Cloud Translation API" — assim essa chave não serve para mais
   nada caso vaze.
7. Cole o valor no seu `.env`, na linha `GOOGLE_TRANSLATE_API_KEY`.
8. Pare o servidor (Ctrl+C) e rode `npm run dev` de novo.

Sem a `GOOGLE_TRANSLATE_API_KEY` configurada, o balão de palavra isolada nas
anotações continua funcionando normalmente (só depende da OpenAI); apenas
a tradução de frases/parágrafos selecionados mostra uma mensagem de erro
amigável até a chave ser configurada.

## Como publicar o Cerne na internet

Este passo a passo assume que o Cerne é para seu uso pessoal (só você faz
login) — é o caso de tudo que foi construído até aqui: existe uma única
conta real usando o portal. Se um dia você quiser convidar outras pessoas,
releia a seção "Sobre convidar outras pessoas" no fim deste guia antes.

### 1. Coloque o código no GitHub

1. Acesse [github.com](https://github.com) e crie uma conta gratuita, se
   ainda não tiver.
2. Clique em "New repository". Dê um nome (ex.: "cerne") e deixe como
   **privado** — o código não precisa ficar público. Não marque nenhuma
   opção de criar `README`/`.gitignore` (o projeto já tem os dois).
3. O GitHub vai mostrar alguns comandos para rodar. Na pasta do projeto, no
   terminal, rode (trocando a URL pela que o GitHub te mostrou):

   ```bash
   git remote add origin https://github.com/SEU-USUARIO/cerne.git
   git push -u origin master
   ```

### 2. Crie o projeto na Vercel

1. Acesse [vercel.com](https://vercel.com) — se você já criou a conta para
   o Vercel Blob (seção acima), use a mesma.
2. Clique em "Add New" > "Project" e escolha "Import" no repositório do
   GitHub que você acabou de criar (a Vercel pode pedir para autorizar o
   acesso ao GitHub na primeira vez — aceite).
3. Na tela de configuração, antes de clicar em "Deploy", abra "Environment
   Variables" e cole **cada uma** das variáveis do seu `.env`, com estas
   diferenças:
   - `AUTH_URL`: use o endereço que a Vercel vai te dar (algo como
     `https://cerne-seunome.vercel.app`) — a própria tela de configuração
     mostra esse endereço antes de você publicar.
   - `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN` e as demais: pode colar
     exatamente os mesmos valores que já estão no seu `.env` local — usar o
     mesmo banco de dados e o mesmo armazenamento de arquivos na versão
     publicada significa que suas trilhas, anotações e progresso de agora
     continuam lá quando você acessar pelo endereço novo (é o mesmo banco,
     só acessado de dois lugares diferentes: seu computador e a internet).
4. Clique em "Deploy" e aguarde alguns minutos.

### 3. Atualize as credenciais do Google

O Google só aceita logins vindos de endereços que você cadastrou antes.

1. Volte ao [console.cloud.google.com](https://console.cloud.google.com),
   no projeto "Cerne" > "Credenciais" > seu "ID do cliente OAuth".
2. Em "Origens JavaScript autorizadas", adicione o endereço novo (sem
   barra no final): `https://cerne-seunome.vercel.app`
3. Em "URIs de redirecionamento autorizados", adicione:
   `https://cerne-seunome.vercel.app/api/auth/callback/google` e também
   `https://cerne-seunome.vercel.app/api/integracoes/google/callback`
4. Salve. **Não remova** as entradas com `localhost:3000` — assim login e
   sincronização continuam funcionando tanto no site publicado quanto na
   sua máquina.

### 4. Confirme as tarefas agendadas (cron)

Na Vercel, abra o projeto > aba "Cron Jobs" e confira se aparecem as três
tarefas (sincronizar Google, relatório semanal, notificações diárias) —
elas são detectadas automaticamente a partir do arquivo `vercel.json` do
projeto, nenhuma configuração extra é necessária. Se alguma não aparecer
(o plano gratuito da Vercel tem um limite de tarefas agendadas), veja a
alternativa registrada em `DECISOES.md` (Fase 7): um serviço externo
gratuito como [cron-job.org](https://cron-job.org) pode chamar o mesmo
endereço (ex.: `https://cerne-seunome.vercel.app/api/cron/relatorio-semanal`)
no horário desejado, enviando o cabeçalho
`Authorization: Bearer SEU_CRON_SECRET`.

### 5. Confira se tudo funciona

Acesse o endereço publicado, entre com sua conta, e confirme que suas
trilhas e seu progresso aparecem normalmente. Teste também o login com
Google e a conexão do Calendar/Drive pelo endereço novo.

### Sobre o aviso "app não verificado" do Google

Enquanto a "Tela de consentimento OAuth" do seu projeto no Google Cloud
estiver em modo de teste (o padrão, e perfeitamente adequado para uso
pessoal), o Google mostra uma tela de aviso "app não verificado" antes de
autorizar — normal, clique em "Avançado" > "Acessar Cerne (não seguro)"
para continuar; é o mesmo Google Cloud que você mesma configurou. Um efeito
colateral desse modo é que a permissão do Calendar/Drive pode expirar
depois de alguns dias, pedindo para reconectar em Configurações — se isso
incomodar, publicar a tela de consentimento (botão "Publish app" no Google
Cloud Console) remove esse limite; para uma conta só sua, isso não exige
passar pela revisão completa do Google.

### Backup dos seus dados

- **Banco de dados (Supabase)**: o plano gratuito do Supabase mantém backups
  diários automáticos com alguns dias de retenção — confira o painel do seu
  projeto, em Database → Backups. Não é preciso configurar nada à parte.
- **Materiais (PDFs e imagens)**: use o botão "Fazer backup no Google
  Drive" de cada material importante na biblioteca — copia o arquivo para
  uma pasta própria ("Materiais do Cerne") na sua conta do Google,
  independente do Vercel Blob.
- Não existe hoje um botão único de "exportar tudo" (anotações, trilhas,
  histórico) — para isso, o backup do próprio Supabase é a rede de segurança.

### Sobre convidar outras pessoas

Tudo acima assume uso pessoal. Se um dia você quiser que outras pessoas
criem conta no Cerne, vale revisar antes: (1) publicar a tela de
consentimento OAuth do Google passa a ser necessário, não só recomendado,
e o Google pode exigir uma revisão de verificação para os escopos de
Calendar/Drive; (2) o plano gratuito do Supabase e da Vercel têm limites de uso
que valem a pena checar antes de crescer; (3) a geração de estrutura por IA
(Anthropic) e o assistente de estudos (OpenAI) têm custo por uso — mais
gente usando aumenta esse custo em duas contas separadas. Nada disso
impede o Cerne de crescer para mais gente, só não foi o desenho original
deste projeto.

## Comandos úteis

```bash
npm run dev        # ambiente de desenvolvimento
npm run build      # build de produção
npm run lint       # checagem de qualidade do código
npm test           # testes automatizados (validador de profundidade, gerador, etc.)
npx prisma studio  # interface visual para ver os dados do banco
npx prisma db seed # recarrega os currículos prontos no banco
```

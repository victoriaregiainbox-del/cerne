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

### 3. Crie um banco de dados PostgreSQL gratuito (Neon)

1. Acesse [neon.com](https://neon.com) e crie uma conta gratuita.
2. Crie um novo projeto (qualquer nome, ex.: "cerne").
3. Na tela do projeto, copie a "Connection string" (endereço de conexão).

### 4. Configure as variáveis de ambiente

1. Copie o arquivo `.env.example` e renomeie a cópia para `.env`.
2. Cole o endereço do Neon no lugar de `DATABASE_URL`.
3. Gere um valor aleatório para `AUTH_SECRET` rodando:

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

## Comandos úteis

```bash
npm run dev        # ambiente de desenvolvimento
npm run build      # build de produção
npm run lint       # checagem de qualidade do código
npm test           # testes automatizados (validador de profundidade, gerador, etc.)
npx prisma studio  # interface visual para ver os dados do banco
npx prisma db seed # recarrega os currículos prontos no banco
```

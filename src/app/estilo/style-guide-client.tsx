"use client";

import { useState, type ReactNode } from "react";
import {
  BookOpen,
  Calendar,
  Brain,
  ListChecks,
  TrendingUp,
  Clock,
  Award,
  Search,
  Settings,
  Bell,
  FileText,
  Layers,
  Inbox,
} from "lucide-react";

import { CerneLogo } from "@/components/icons/cerne-logo";
import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TRACK_COLORS } from "@/lib/design/track-colors";

const TOKENS_COR = [
  { nome: "--color-bg", uso: "Fundo da página" },
  { nome: "--color-bg-subtle", uso: "Fundo de seções e áreas neutras" },
  { nome: "--color-surface", uso: "Fundo de cartões e superfícies elevadas" },
  { nome: "--color-border", uso: "Bordas discretas" },
  { nome: "--color-border-strong", uso: "Bordas de campos e divisórias" },
  { nome: "--color-fg", uso: "Texto principal" },
  { nome: "--color-fg-muted", uso: "Texto secundário" },
  { nome: "--color-fg-subtle", uso: "Texto terciário / placeholder" },
];

const TOKENS_SEMANTICOS = [
  { nome: "primary", classe: "bg-primary text-primary-fg" },
  { nome: "success", classe: "bg-success text-success-fg" },
  { nome: "warning", classe: "bg-warning text-warning-fg" },
  { nome: "danger", classe: "bg-danger text-danger-fg" },
  { nome: "info", classe: "bg-info text-info-fg" },
];

const ICONES = [
  { Icone: BookOpen, nome: "BookOpen" },
  { Icone: Calendar, nome: "Calendar" },
  { Icone: Brain, nome: "Brain" },
  { Icone: ListChecks, nome: "ListChecks" },
  { Icone: TrendingUp, nome: "TrendingUp" },
  { Icone: Clock, nome: "Clock" },
  { Icone: Award, nome: "Award" },
  { Icone: Search, nome: "Search" },
  { Icone: Settings, nome: "Settings" },
  { Icone: Bell, nome: "Bell" },
  { Icone: FileText, nome: "FileText" },
  { Icone: Layers, nome: "Layers" },
];

function Secao({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 border-b border-border pb-10">
      <div>
        <h2 className="text-xl font-semibold text-fg">{titulo}</h2>
        {descricao ? <p className="mt-1 text-sm text-fg-muted">{descricao}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function StyleGuideClient() {
  const [switchLigado, setSwitchLigado] = useState(true);
  const [caixaMarcada, setCaixaMarcada] = useState(false);

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-6 sm:py-12 sm:px-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CerneLogo className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold text-fg">Guia de estilo</h1>
            <p className="text-sm text-fg-muted">
              Fonte da verdade visual do Cerne — só existe em desenvolvimento.
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <Secao
        titulo="Cores neutras"
        descricao="Tokens de fundo, superfície, borda e texto. Os dois temas usam os mesmos nomes de token — só o valor muda."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TOKENS_COR.map((token) => (
            <div key={token.nome} className="space-y-2">
              <div
                className="h-16 rounded-lg border border-border"
                style={{ background: `var(${token.nome})` }}
              />
              <p className="font-mono text-xs text-fg">{token.nome}</p>
              <p className="text-xs text-fg-subtle">{token.uso}</p>
            </div>
          ))}
        </div>
      </Secao>

      <Secao
        titulo="Cores semânticas"
        descricao="Usadas para estados e feedback — nunca para identificar uma trilha (isso é papel da paleta de trilhas, abaixo)."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TOKENS_SEMANTICOS.map((token) => (
            <div
              key={token.nome}
              className={`flex h-16 items-center justify-center rounded-lg text-sm font-medium ${token.classe}`}
            >
              {token.nome}
            </div>
          ))}
        </div>
      </Secao>

      <Secao
        titulo="Paleta das trilhas"
        descricao="Cada matéria recebe uma destas cores, usada com consistência na árvore, no calendário, nos gráficos e nos flashcards."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {Object.entries(TRACK_COLORS).map(([slug, cor]) => (
            <div key={slug} className="space-y-2">
              <div className={`h-12 rounded-lg ${cor.bg}`} />
              <p className="text-sm font-medium text-fg">{cor.label}</p>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${cor.chip}`}>
                Exemplo
              </span>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo="Tipografia">
        <div className="space-y-3">
          <p className="text-4xl font-semibold text-fg">Título grande — 36px</p>
          <p className="text-2xl font-semibold text-fg">Título de seção — 24px</p>
          <p className="text-lg font-medium text-fg">Subtítulo — 18px</p>
          <p className="text-base text-fg">Texto padrão — 16px, para leitura confortável em blocos longos.</p>
          <p className="text-sm text-fg-muted">Texto secundário — 14px</p>
          <p className="text-xs text-fg-subtle">Texto auxiliar — 12px</p>
          <p className="font-mono text-sm text-fg">const trilha = &quot;python-para-iniciantes&quot;;</p>
        </div>
      </Secao>

      <Secao titulo="Ícones" descricao="Conjunto lucide — traço consistente, cor herdada do texto.">
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-6">
          {ICONES.map(({ Icone, nome }) => (
            <div key={nome} className="flex flex-col items-center gap-1.5 text-fg-muted">
              <Icone className="h-5 w-5" />
              <span className="text-xs">{nome}</span>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo="Botões">
        <div className="flex flex-wrap gap-3">
          <Button variante="primaria">Primária</Button>
          <Button variante="secundaria">Secundária</Button>
          <Button variante="fantasma">Fantasma</Button>
          <Button variante="perigo">Perigo</Button>
          <Button variante="primaria" disabled>
            Desabilitada
          </Button>
        </div>
      </Secao>

      <Secao titulo="Campos de formulário">
        <div className="max-w-sm space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="exemplo-campo">Nome da trilha</Label>
            <Input id="exemplo-campo" placeholder="Ex.: Inglês para viagem" />
            <HelperText>Isso vira o título da sua trilha de estudo.</HelperText>
          </div>
          <ErrorText>Exemplo de mensagem de erro.</ErrorText>
        </div>
      </Secao>

      <Secao titulo="Selos e progresso">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tom="neutro">Neutro</Badge>
          <Badge tom="primario">Primário</Badge>
          <Badge tom="sucesso">Dominado</Badge>
          <Badge tom="aviso">Precisa revisar</Badge>
          <Badge tom="perigo">Atrasado</Badge>
          <Badge tom="info">Novidade</Badge>
        </div>
        <div className="max-w-sm space-y-2 pt-2">
          <Progress valor={72} rotulo="Progresso da trilha" />
          <p className="text-xs text-fg-subtle">72% concluído</p>
        </div>
      </Secao>

      <Secao titulo="Controles">
        <div className="flex flex-wrap items-center gap-8">
          <Switch checked={switchLigado} onCheckedChange={setSwitchLigado} label="Notificar por e-mail" id="switch-exemplo" />
          <Checkbox checked={caixaMarcada} onCheckedChange={setCaixaMarcada} label="Marcar como concluído" id="checkbox-exemplo" />
          <Tooltip conteudo="Isso é uma dica contextual">
            <Button variante="secundaria" tamanho="sm">
              Passe o mouse aqui
            </Button>
          </Tooltip>
        </div>
      </Secao>

      <Secao titulo="Abas">
        <Tabs defaultValue="fundamentos" className="max-w-sm">
          <TabsList>
            <TabsTrigger value="fundamentos">Fundamentos</TabsTrigger>
            <TabsTrigger value="intermediario">Intermediário</TabsTrigger>
            <TabsTrigger value="avancado">Avançado</TabsTrigger>
          </TabsList>
          <TabsContent value="fundamentos" className="pt-3 text-sm text-fg-muted">
            Conteúdo do nível fundamentos.
          </TabsContent>
          <TabsContent value="intermediario" className="pt-3 text-sm text-fg-muted">
            Conteúdo do nível intermediário.
          </TabsContent>
          <TabsContent value="avancado" className="pt-3 text-sm text-fg-muted">
            Conteúdo do nível avançado.
          </TabsContent>
        </Tabs>
      </Secao>

      <Secao titulo="Janela modal">
        <Dialog>
          <DialogTrigger asChild>
            <Button variante="secundaria">Abrir modal de exemplo</Button>
          </DialogTrigger>
          <DialogContent
            titulo="Arquivar trilha"
            descricao="Você pode reativar a trilha depois, nada é perdido."
          >
            <div className="flex justify-end gap-2">
              <Button variante="secundaria" tamanho="sm">
                Cancelar
              </Button>
              <Button variante="perigo" tamanho="sm">
                Arquivar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </Secao>

      <Secao titulo="Carregamento (skeleton)">
        <div className="max-w-sm space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-24 w-full" />
        </div>
      </Secao>

      <Secao
        titulo="Estado vazio"
        descricao="Todo estado vazio explica o que fazer a seguir — nunca só 'nada por aqui'."
      >
        <EmptyState
          icone={<Inbox />}
          titulo="Nenhuma trilha ainda"
          descricao="Diga o que você quer estudar e o Cerne monta uma estrutura completa para você adotar, editar ou usar como ponto de partida."
          acao={<Button tamanho="sm">Criar minha primeira trilha</Button>}
        />
      </Secao>

      <Secao titulo="Cartão">
        <Card className="max-w-sm">
          <p className="font-medium text-fg">Título do cartão</p>
          <p className="mt-1 text-sm text-fg-muted">
            Superfície padrão para agrupar conteúdo relacionado.
          </p>
        </Card>
      </Secao>
    </main>
  );
}

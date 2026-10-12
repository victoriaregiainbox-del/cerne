"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Notification, TipoNotificacao } from "@prisma/client";
import { Bell, Clock, RotateCw, TriangleAlert, FileBarChart, CheckCheck } from "lucide-react";

import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  listarNotificacoesAction,
  contarNaoLidasAction,
  marcarComoLidaAction,
  marcarTodasComoLidasAction,
} from "@/lib/notifications/actions";

const URL_POR_TIPO: Record<TipoNotificacao, string> = {
  HORA_DE_ESTUDAR: "/calendario",
  REVISAO_PENDENTE: "/revisao",
  META_EM_RISCO: "/metas",
  RELATORIO_SEMANAL: "/relatorios",
};

const ICONE_POR_TIPO: Record<TipoNotificacao, typeof Clock> = {
  HORA_DE_ESTUDAR: Clock,
  REVISAO_PENDENTE: RotateCw,
  META_EM_RISCO: TriangleAlert,
  RELATORIO_SEMANAL: FileBarChart,
};

function formatarDataHora(data: Date): string {
  return new Date(data).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

// Busca a contagem de não lidas ao montar (não a cada render) — atualizações
// em tempo real (outra aba lendo, o cron criando uma nova) não são
// refletidas ao vivo aqui; a próxima navegação/abertura do sino já resolve
// isso, o que é suficiente para um contador de sino, não um chat.
export function NotificationBell() {
  const [aberto, setAberto] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);
  const [notificacoes, setNotificacoes] = useState<Notification[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    contarNaoLidasAction().then(setNaoLidas).catch(() => {});
  }, []);

  async function aoAbrir(novoAberto: boolean) {
    setAberto(novoAberto);
    if (novoAberto && !carregado) {
      const lista = await listarNotificacoesAction();
      setNotificacoes(lista);
      setCarregado(true);
    }
  }

  async function abrirNotificacao(notificacao: Notification) {
    if (!notificacao.read) {
      setNotificacoes((atual) => atual.map((n) => (n.id === notificacao.id ? { ...n, read: true } : n)));
      setNaoLidas((atual) => Math.max(0, atual - 1));
      await marcarComoLidaAction(notificacao.id);
    }
    setAberto(false);
  }

  async function marcarTodas() {
    setNotificacoes((atual) => atual.map((n) => ({ ...n, read: true })));
    setNaoLidas(0);
    await marcarTodasComoLidasAction();
  }

  return (
    <Popover open={aberto} onOpenChange={aoAbrir}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative rounded-md p-2.5 text-fg-muted hover:bg-bg-subtle hover:text-fg lg:p-1.5"
          aria-label={naoLidas > 0 ? `Notificações (${naoLidas} não lidas)` : "Notificações"}
        >
          <Bell className="h-4 w-4" />
          {naoLidas > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-fg">
              {naoLidas > 9 ? "9+" : naoLidas}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-80 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-fg">Notificações</p>
          {naoLidas > 0 ? (
            <button
              type="button"
              onClick={marcarTodas}
              className="flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-fg"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como lidas
            </button>
          ) : null}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {notificacoes.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-fg-subtle">
              Nenhuma notificação por aqui ainda.
            </p>
          ) : (
            <ul>
              {notificacoes.map((notificacao) => {
                const Icone = ICONE_POR_TIPO[notificacao.type];
                return (
                  <li key={notificacao.id}>
                    <Link
                      href={URL_POR_TIPO[notificacao.type]}
                      onClick={() => abrirNotificacao(notificacao)}
                      className={
                        "flex gap-3 border-b border-border px-4 py-3 text-left hover:bg-bg-subtle last:border-0 " +
                        (notificacao.read ? "" : "bg-primary-soft-bg/40")
                      }
                    >
                      <Icone className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-fg">{notificacao.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-fg-muted">{notificacao.body}</p>
                        <p className="mt-1 text-[11px] text-fg-subtle">{formatarDataHora(notificacao.createdAt)}</p>
                      </div>
                      {!notificacao.read ? (
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}


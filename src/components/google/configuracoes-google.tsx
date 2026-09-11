"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Unplug } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  desconectarGoogleAction,
  atualizarPreferenciasGoogleAction,
  sincronizarAgoraAction,
} from "@/lib/google/actions";

interface StatusIntegracao {
  conectado: boolean;
  calendarEnabled: boolean;
  driveEnabled: boolean;
  driveEscopoConcedido: boolean;
  lastSyncAt: Date | null;
  lastSyncError: string | null;
}

export function ConfiguracoesGoogle({ status }: { status: StatusIntegracao }) {
  const router = useRouter();
  const [, iniciarTransicao] = useTransition();
  const [sincronizando, setSincronizando] = useState(false);
  const [mensagemSync, setMensagemSync] = useState<string | null>(null);

  function atualizar() {
    iniciarTransicao(() => router.refresh());
  }

  async function alternarCalendario(ligado: boolean) {
    await atualizarPreferenciasGoogleAction({ calendarEnabled: ligado });
    atualizar();
  }

  async function alternarDrive(ligado: boolean) {
    if (ligado && !status.driveEscopoConcedido) {
      // Ainda não pedimos a permissão do Drive pra essa pessoa — manda pro
      // consentimento incremental em vez de só marcar o switch. Precisa ser
      // uma navegação de página inteira mesmo (não client-side): o destino
      // é uma Route Handler que devolve um redirect HTTP pro Google, e o
      // fluxo de OAuth depende de cookies definidos nessa navegação real.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/api/integracoes/google/conectar?drive=1";
      return;
    }
    await atualizarPreferenciasGoogleAction({ driveEnabled: ligado });
    atualizar();
  }

  async function sincronizar() {
    setSincronizando(true);
    setMensagemSync(null);
    try {
      const resultado = await sincronizarAgoraAction();
      setMensagemSync(
        `Sincronizado: ${resultado.enviados} enviado(s) para o Google, ${resultado.recebidos} recebido(s) de lá.`
      );
    } catch (erro) {
      setMensagemSync(erro instanceof Error ? erro.message : "Não foi possível sincronizar agora.");
    } finally {
      setSincronizando(false);
      atualizar();
    }
  }

  async function desconectar() {
    if (!window.confirm("Desconectar sua conta do Google? A sincronização do calendário para de funcionar.")) {
      return;
    }
    await desconectarGoogleAction();
    atualizar();
  }

  if (!status.conectado) {
    return (
      <Card className="space-y-3">
        <p className="font-medium text-fg">Google Calendar e Drive</p>
        <p className="text-sm text-fg-muted">
          Conecte sua conta do Google para os blocos de estudo do Cerne aparecerem automaticamente
          no seu calendário, em um calendário próprio chamado &quot;Portal de Estudos (Cerne)&quot; —
          e para alterações feitas lá (mudar hora, apagar) voltarem pra cá.
        </p>
        <a
          href="/api/integracoes/google/conectar"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg hover:bg-primary-hover"
        >
          Conectar conta do Google
        </a>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-fg">Google Calendar e Drive</p>
        <Badge tom="sucesso">Conectado</Badge>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-fg">Sincronizar com o Google Calendar</p>
          <p className="text-xs text-fg-subtle">
            Blocos de estudo viram eventos no calendário &quot;Portal de Estudos (Cerne)&quot;.
          </p>
        </div>
        <Switch checked={status.calendarEnabled} onCheckedChange={alternarCalendario} label="Sincronizar com o Google Calendar" />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-fg">Backup de materiais no Google Drive</p>
          <p className="text-xs text-fg-subtle">
            Ativa o botão de backup manual em cada material (PDF ou imagem) da sua biblioteca. Os
            arquivos enviados vão para uma pasta própria chamada &quot;Materiais do Cerne&quot; no
            seu Drive — nada é enviado automaticamente, só quando você clicar em fazer backup.
          </p>
        </div>
        <Switch checked={status.driveEnabled} onCheckedChange={alternarDrive} label="Backup no Google Drive" />
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button variante="secundaria" tamanho="sm" onClick={sincronizar} disabled={sincronizando}>
            <RefreshCw className={`h-4 w-4 ${sincronizando ? "animate-spin" : ""}`} />
            {sincronizando ? "Sincronizando..." : "Sincronizar agora"}
          </Button>
          <Button variante="perigo" tamanho="sm" onClick={desconectar}>
            <Unplug className="h-4 w-4" /> Desconectar
          </Button>
        </div>

        {status.lastSyncAt ? (
          <p className="text-xs text-fg-subtle">
            Última sincronização: {new Date(status.lastSyncAt).toLocaleString("pt-BR")}
          </p>
        ) : (
          <p className="text-xs text-fg-subtle">Ainda não sincronizado.</p>
        )}

        {mensagemSync ? <p className="text-sm text-fg-muted">{mensagemSync}</p> : null}
        {status.lastSyncError ? <p className="text-sm text-danger">{status.lastSyncError}</p> : null}
      </div>
    </Card>
  );
}

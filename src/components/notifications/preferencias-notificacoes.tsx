"use client";

import { Fragment, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { atualizarPreferenciasNotificacaoAction } from "@/lib/notifications/actions";
import type { CampoPreferenciaNotificacao } from "@/lib/notifications/service";

interface Preferencias {
  notifyStudyReminderApp: boolean;
  notifyStudyReminderEmail: boolean;
  notifyReviewDueApp: boolean;
  notifyReviewDueEmail: boolean;
  notifyGoalAtRiskApp: boolean;
  notifyGoalAtRiskEmail: boolean;
  notifyWeeklyReportEmail: boolean;
}

const LINHAS: Array<{ titulo: string; descricao: string; app?: CampoPreferenciaNotificacao; email: CampoPreferenciaNotificacao }> = [
  {
    titulo: "Blocos de estudo do dia",
    descricao: "Um resumo dos blocos agendados para hoje, uma vez por dia de manhã.",
    app: "notifyStudyReminderApp",
    email: "notifyStudyReminderEmail",
  },
  {
    titulo: "Revisão pendente",
    descricao: "Quando você tem cartões de revisão esperando.",
    app: "notifyReviewDueApp",
    email: "notifyReviewDueEmail",
  },
  {
    titulo: "Meta em risco",
    descricao: "Quando o ritmo atual dificilmente vai bater uma meta antes do prazo.",
    app: "notifyGoalAtRiskApp",
    email: "notifyGoalAtRiskEmail",
  },
  {
    titulo: "Relatório semanal",
    descricao: "O relatório sempre aparece dentro do site — isto liga também o envio por e-mail.",
    email: "notifyWeeklyReportEmail",
  },
];

export function PreferenciasNotificacoes({ preferencias }: { preferencias: Preferencias }) {
  const router = useRouter();
  const [, iniciarTransicao] = useTransition();

  async function alternar(campo: CampoPreferenciaNotificacao, ligado: boolean) {
    await atualizarPreferenciasNotificacaoAction({ [campo]: ligado });
    iniciarTransicao(() => router.refresh());
  }

  return (
    <Card className="space-y-4">
      <p className="font-medium text-fg">Notificações</p>

      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 gap-y-4">
        <span />
        <span className="text-xs font-medium text-fg-subtle">No site</span>
        <span className="text-xs font-medium text-fg-subtle">Por e-mail</span>

        {LINHAS.map((linha) => (
          <Fragment key={linha.titulo}>
            <div>
              <p className="text-sm text-fg">{linha.titulo}</p>
              <p className="text-xs text-fg-subtle">{linha.descricao}</p>
            </div>
            <div className="flex justify-center">
              {linha.app ? (
                <Switch
                  checked={preferencias[linha.app]}
                  onCheckedChange={(ligado) => alternar(linha.app!, ligado)}
                  label={`${linha.titulo} — no site`}
                />
              ) : (
                <span className="text-fg-subtle">—</span>
              )}
            </div>
            <div className="flex justify-center">
              <Switch
                checked={preferencias[linha.email]}
                onCheckedChange={(ligado) => alternar(linha.email, ligado)}
                label={`${linha.titulo} — por e-mail`}
              />
            </div>
          </Fragment>
        ))}
      </div>
    </Card>
  );
}

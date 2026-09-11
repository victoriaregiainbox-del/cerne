import { Award } from "lucide-react";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatarDataPorExtenso } from "@/lib/growth/format";

interface Conquista {
  id: string;
  key: string;
  title: string;
  description: string;
  iconSvg: string;
  earnedAt: Date | null;
}

interface ItemLinhaDoTempo {
  id: string;
  earnedAt: Date;
  key: string;
  title: string;
  description: string;
  iconSvg: string;
}

function IconeConquista({ iconSvg, className }: { iconSvg: string; className: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: iconSvg }} />;
}

export function AchievementsSection({
  conquistas,
  linhaDoTempo,
}: {
  conquistas: Conquista[];
  linhaDoTempo: ItemLinhaDoTempo[];
}) {
  const recentes = linhaDoTempo.slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-fg">Conquistas</h2>
        <span className="text-sm text-fg-muted">
          {conquistas.filter((c) => c.earnedAt).length} de {conquistas.length} desbloqueadas
        </span>
      </div>

      {recentes.length > 0 ? (
        <Card className="space-y-4">
          <p className="text-sm font-medium text-fg">Linha do tempo recente</p>
          <ul className="space-y-3 border-l border-border pl-4">
            {recentes.map((item) => (
              <li key={item.id} className="relative">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                <div className="flex items-start gap-3">
                  <IconeConquista
                    iconSvg={item.iconSvg}
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary [&_svg]:h-5 [&_svg]:w-5"
                  />
                  <div>
                    <p className="text-sm font-medium text-fg">{item.title}</p>
                    <p className="text-xs text-fg-subtle">{formatarDataPorExtenso(item.earnedAt)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyState
          icone={<Award />}
          titulo="Nenhuma conquista ainda"
          descricao="Registre sessões de estudo, revise cartões e complete simulados para desbloquear conquistas."
        />
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {conquistas.map((conquista) => {
          const conquistada = Boolean(conquista.earnedAt);
          return (
            <div
              key={conquista.id}
              className={
                conquistada
                  ? "space-y-2 rounded-xl border border-border bg-primary-soft-bg p-4"
                  : "space-y-2 rounded-xl border border-dashed border-border bg-bg-subtle p-4 opacity-60"
              }
            >
              <IconeConquista
                iconSvg={conquista.iconSvg}
                className={
                  conquistada
                    ? "h-6 w-6 text-primary-soft-fg [&_svg]:h-6 [&_svg]:w-6"
                    : "h-6 w-6 text-fg-subtle [&_svg]:h-6 [&_svg]:w-6"
                }
              />
              <p className={conquistada ? "text-sm font-semibold text-primary-soft-fg" : "text-sm font-semibold text-fg-subtle"}>
                {conquista.title}
              </p>
              <p className={conquistada ? "text-xs text-primary-soft-fg/80" : "text-xs text-fg-subtle"}>
                {conquista.description}
              </p>
              {conquista.earnedAt ? (
                <p className="text-xs font-medium text-primary-soft-fg/80">
                  Conquistada em {formatarDataPorExtenso(conquista.earnedAt)}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

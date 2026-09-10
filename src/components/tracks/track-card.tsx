import Link from "next/link";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { corDaTrilha } from "./track-badge-color";

const ROTULO_NIVEL: Record<string, string> = {
  FUNDAMENTOS: "Fundamentos",
  INTERMEDIARIO: "Intermediário",
  AVANCADO: "Avançado",
  ESPECIALIZACAO: "Especialização",
};

interface TrackCardProps {
  id: string;
  titulo: string;
  cor: string;
  progresso: number;
  nivelAtual: string;
  status: string;
}

export function TrackCard({ id, titulo, cor, progresso, nivelAtual, status }: TrackCardProps) {
  const corTrilha = corDaTrilha(cor);

  return (
    <Link
      href={`/trilhas/${id}`}
      className="block rounded-xl border border-border bg-surface p-5 shadow-sm transition-colors hover:bg-surface-hover"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={`h-3 w-3 shrink-0 rounded-full ${corTrilha.bg}`} aria-hidden="true" />
          <h3 className="font-semibold text-fg">{titulo}</h3>
        </div>
        {status === "ARQUIVADA" ? <Badge tom="neutro">Arquivada</Badge> : null}
      </div>

      <div className="mt-4 space-y-1.5">
        <Progress valor={progresso} rotulo={`Progresso de ${titulo}`} />
        <div className="flex items-center justify-between text-xs text-fg-subtle">
          <span>{progresso}% concluído</span>
          <span>{ROTULO_NIVEL[nivelAtual] ?? nivelAtual}</span>
        </div>
      </div>
    </Link>
  );
}

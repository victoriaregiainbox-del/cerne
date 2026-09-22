"use client";

import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { usePreferenciaTraducao } from "@/components/providers/preferencia-traducao-provider";

export function PreferenciaTraducaoCard() {
  const { ativado, alternar } = usePreferenciaTraducao();

  return (
    <Card className="space-y-3">
      <p className="font-medium text-fg">Tradução inglês ↔ português</p>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-fg">Tradução ao passar o mouse nas anotações</p>
          <p className="text-xs text-fg-subtle">
            Sublinha palavras em inglês reconhecidas e mostra a tradução ao passar o mouse ou tocar nelas.
            Selecionar um trecho para traduzir continua funcionando mesmo desligado.
          </p>
        </div>
        <Switch
          checked={ativado}
          onCheckedChange={alternar}
          label="Tradução ao passar o mouse"
        />
      </div>
    </Card>
  );
}

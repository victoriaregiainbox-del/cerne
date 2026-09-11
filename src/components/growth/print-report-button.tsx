"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

// Exportar em PDF sem biblioteca extra: o navegador já sabe "imprimir para
// PDF" — só precisamos garantir que o layout impresso fique limpo (ver as
// classes print:hidden na página de detalhe e no cabeçalho do site).
export function PrintReportButton() {
  return (
    <Button variante="secundaria" onClick={() => window.print()} className="print:hidden">
      <Printer className="h-4 w-4" />
      Exportar PDF
    </Button>
  );
}

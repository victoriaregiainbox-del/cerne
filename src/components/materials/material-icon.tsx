import { FileText, Image as ImageIcon, Link2 } from "lucide-react";
import type { TipoMaterial } from "@prisma/client";

export function MaterialIcon({ tipo, className }: { tipo: TipoMaterial; className?: string }) {
  if (tipo === "PDF") return <FileText className={className} />;
  if (tipo === "IMAGEM") return <ImageIcon className={className} />;
  return <Link2 className={className} />;
}

export function rotuloTipoMaterial(tipo: TipoMaterial): string {
  if (tipo === "PDF") return "PDF";
  if (tipo === "IMAGEM") return "Imagem";
  return "Link";
}

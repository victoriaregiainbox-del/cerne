import { notFound } from "next/navigation";

import { StyleGuideClient } from "./style-guide-client";

export const metadata = {
  title: "Guia de estilo — Cerne",
};

// Referência viva do design system, não uma tela do produto — por isso só
// existe fora de produção.
export default function EstiloPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <StyleGuideClient />;
}

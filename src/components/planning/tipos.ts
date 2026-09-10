import type { listarEventosPeriodoAction, listarMetasAction } from "@/lib/planning/actions";

export type EventoCalendario = Awaited<ReturnType<typeof listarEventosPeriodoAction>>[number];
export type MetaComProgresso = Awaited<ReturnType<typeof listarMetasAction>>[number];

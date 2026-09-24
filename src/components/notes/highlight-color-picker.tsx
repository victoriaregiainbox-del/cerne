"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Ban } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";
import { hexParaHsv, hexParaRgba, hexValido, hsvParaHex, normalizarHex, type HSV } from "@/lib/design/color";
import { registrarUltimoHex } from "@/components/notes/atalho-ultima-cor";
import { PaletasDeCores } from "@/components/notes/paletas-de-cores";

type ModoDeCor = "fundo" | "texto";

const ALFA_DESTAQUE = 0.35;
const CHAVE_RECENTES = "cerne-cores-destaque-recentes";
const MAX_RECENTES = 6;

// Cores rápidas pedidas — como marca-texto (fundo) levam a mesma transparência
// do resto do sistema, calibrada pra continuar legível nos dois temas; como
// cor de texto, o hex é aplicado sólido (é a própria cor da letra, não uma
// camada por cima de nada).
const CORES_RAPIDAS = [
  { rotulo: "Roxo", hex: "#a855f7" },
  { rotulo: "Azul claro", hex: "#38bdf8" },
  { rotulo: "Rosa", hex: "#f472b6" },
] as const;

function lerRecentes(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const bruto = window.localStorage.getItem(CHAVE_RECENTES);
    const lista = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? lista.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function salvarRecente(hex: string) {
  try {
    const atuais = lerRecentes().filter((cor) => cor !== hex);
    window.localStorage.setItem(CHAVE_RECENTES, JSON.stringify([hex, ...atuais].slice(0, MAX_RECENTES)));
  } catch {
    // localStorage indisponível (modo privado etc.) — a cor ainda é aplicada,
    // só não fica lembrada da próxima vez.
  }
}

// Quadrado de saturação/brilho + barra de matiz, construído só com CSS
// (gradientes) e eventos de ponteiro — nenhuma dependência nova, e evita
// completamente o <input type="color"> nativo (abriria o seletor do SO).
function QuadradoSaturacaoBrilho({ hsv, onMudar }: { hsv: HSV; onMudar: (parcial: Partial<HSV>) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  function aoArrastar(event: React.PointerEvent<HTMLDivElement>) {
    const alvo = ref.current;
    if (!alvo) return;
    alvo.setPointerCapture(event.pointerId);

    function atualizar(clientX: number, clientY: number) {
      const retangulo = alvo!.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (clientX - retangulo.left) / retangulo.width));
      const y = Math.min(1, Math.max(0, (clientY - retangulo.top) / retangulo.height));
      onMudar({ s: x * 100, v: (1 - y) * 100 });
    }

    atualizar(event.clientX, event.clientY);

    function aoMover(moverEvento: PointerEvent) {
      atualizar(moverEvento.clientX, moverEvento.clientY);
    }
    function aoSoltar() {
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("pointerup", aoSoltar);
    }
    window.addEventListener("pointermove", aoMover);
    window.addEventListener("pointerup", aoSoltar);
  }

  return (
    <div
      ref={ref}
      onPointerDown={aoArrastar}
      className="relative h-32 w-full cursor-crosshair touch-none rounded-lg"
      style={{
        backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
        backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
    >
      <div
        className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
        style={{ left: `${hsv.s}%`, bottom: `${hsv.v}%` }}
      />
    </div>
  );
}

function BarraDeMatiz({ hue, onMudar }: { hue: number; onMudar: (hue: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  function aoArrastar(event: React.PointerEvent<HTMLDivElement>) {
    const alvo = ref.current;
    if (!alvo) return;
    alvo.setPointerCapture(event.pointerId);

    function atualizar(clientX: number) {
      const retangulo = alvo!.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (clientX - retangulo.left) / retangulo.width));
      onMudar(x * 360);
    }

    atualizar(event.clientX);

    function aoMover(moverEvento: PointerEvent) {
      atualizar(moverEvento.clientX);
    }
    function aoSoltar() {
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("pointerup", aoSoltar);
    }
    window.addEventListener("pointermove", aoMover);
    window.addEventListener("pointerup", aoSoltar);
  }

  return (
    <div
      ref={ref}
      onPointerDown={aoArrastar}
      className="relative h-3 w-full cursor-pointer touch-none rounded-full"
      style={{
        background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
      }}
    >
      <div
        className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-transparent shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
        style={{ left: `${(hue / 360) * 100}%` }}
      />
    </div>
  );
}

export function HighlightColorPicker({
  corFundoAtual,
  corTextoAtual,
  onEscolherFundo,
  onEscolherTexto,
  onLimparTudo,
  aberto: abertoControlado,
  onOpenChange: onOpenChangeControlado,
  classNameTrigger,
}: {
  corFundoAtual: string | null;
  corTextoAtual: string | null;
  onEscolherFundo: (rgba: string) => void;
  onEscolherTexto: (hex: string) => void;
  onLimparTudo: () => void;
  aberto?: boolean;
  onOpenChange?: (aberto: boolean) => void;
  classNameTrigger?: string;
}) {
  const [abertoInterno, setAbertoInterno] = useState(false);
  const aberto = abertoControlado !== undefined ? abertoControlado : abertoInterno;
  const setAberto = (novoAberto: boolean) => {
    setAbertoInterno(novoAberto);
    onOpenChangeControlado?.(novoAberto);
  };

  const [modo, setModo] = useState<ModoDeCor>("fundo");
  // Começa exatamente no hex mostrado no campo (antes eram valores de
  // matiz/saturação aproximados, e a cor real por trás divergia do "#A855F7"
  // exibido — o que aparecia na tela não era o que seria aplicado/guardado).
  const [hsv, setHsv] = useState<HSV>(() => hexParaHsv("#a855f7") ?? { h: 271, s: 66, v: 97 });
  const [hexDigitado, setHexDigitado] = useState("A855F7");
  const [recentes, setRecentes] = useState<string[]>([]);
  // Nome gerado por instância, nunca reaproveitado: um nome fixo (tentativa
  // anterior) deixa o Chrome acumular, com o tempo, memória de
  // autopreenchimento própria pra esse nome exato e sugerir/completar
  // sozinho o que já foi digitado antes — sobrepondo o que a pessoa está
  // tentando escrever agora. Um nome que nunca se repete não dá ao
  // navegador nada pra lembrar nesse campo especificamente.
  const idHex = useId();
  const [hexFocado, setHexFocado] = useState(false);

  useEffect(() => {
    function tratarEventoAbrir() {
      setAbertoInterno(true);
      onOpenChangeControlado?.(true);
    }
    window.addEventListener("cerne:abrir-color-picker", tratarEventoAbrir);
    return () => window.removeEventListener("cerne:abrir-color-picker", tratarEventoAbrir);
  }, [onOpenChangeControlado]);

  useEffect(() => {
    // Sincroniza com o localStorage (sistema externo) ao abrir o popover —
    // não é estado derivável durante a renderização, mesmo padrão já usado em
    // limpar-cronograma-dialog.tsx.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (aberto) setRecentes(lerRecentes());
  }, [aberto]);

  const hexAtualDoPicker = hsvParaHex(hsv);

  function aplicarHex(hex: string) {
    if (!hexValido(hex)) return;
    const normalizado = normalizarHex(hex);
    const novoHsv = hexParaHsv(normalizado);
    if (novoHsv) setHsv(novoHsv);
    setHexDigitado(normalizado.replace(/^#/, "").toUpperCase());
  }

  function escolher(hex: string) {
    const normalizado = normalizarHex(hex);
    if (modo === "fundo") {
      onEscolherFundo(hexParaRgba(normalizado, ALFA_DESTAQUE));
    } else {
      onEscolherTexto(normalizado);
    }
    registrarUltimoHex(normalizado);
    salvarRecente(normalizado);
    setAberto(false);
  }

  const corIndicadorFundo = corFundoAtual ?? undefined;
  const corIndicadorTexto = corTextoAtual ?? undefined;

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <Tooltip conteudo="Cor e destaque (Ctrl+Shift+H rápido, Ctrl+Alt+H paleta)">
        <PopoverTrigger asChild>
          <Button
            type="button"
            variante="fantasma"
            tamanho="sm"
            onMouseDown={(e) => e.preventDefault()}
            className={cn("relative h-8 w-8 p-0", classNameTrigger)}
            aria-label="Cor e destaque"
          >
            {corIndicadorFundo ? (
              <span className="absolute inset-1 -z-10 rounded-md" style={{ backgroundColor: corIndicadorFundo }} />
            ) : null}
            <span className="flex flex-col items-center justify-center leading-none font-bold text-xs">
              <span style={corIndicadorTexto ? { color: corIndicadorTexto } : undefined}>A</span>
              <span
                className="mt-0.5 h-0.5 w-3.5 rounded-full"
                style={{ backgroundColor: corIndicadorTexto || corIndicadorFundo || "currentColor" }}
              />
            </span>
          </Button>
        </PopoverTrigger>
      </Tooltip>

      {/* max-h/overflow: com as paletas, o popover fica alto — a variável
          --radix-popover-content-available-height é o espaço que sobra na
          tela, então ele rola por dentro em vez de vazar para fora dela. */}
      <PopoverContent
        align="start"
        className="scrollbar-tema max-h-[var(--radix-popover-content-available-height)] w-72 space-y-3 overflow-y-auto p-3"
      >
        <div className="flex gap-1 rounded-lg border border-border bg-bg-subtle p-1">
          <button
            type="button"
            onClick={() => setModo("fundo")}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              modo === "fundo" ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg"
            )}
          >
            Fundo
          </button>
          <button
            type="button"
            onClick={() => setModo("texto")}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              modo === "texto" ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg"
            )}
          >
            Texto
          </button>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-fg-muted">Cores rápidas</p>
          <div className="flex items-center gap-2">
            {CORES_RAPIDAS.map((cor) => (
              <button
                key={cor.hex}
                type="button"
                onClick={() => escolher(cor.hex)}
                aria-label={cor.rotulo}
                title={cor.rotulo}
                className="h-7 w-7 rounded-full border border-border-strong transition-transform hover:scale-110"
                style={{
                  backgroundColor: modo === "fundo" ? hexParaRgba(cor.hex, ALFA_DESTAQUE) : cor.hex,
                  boxShadow: `inset 0 0 0 1px ${cor.hex}55`,
                }}
              />
            ))}

            <button
              type="button"
              onClick={() => {
                onLimparTudo();
                setAberto(false);
              }}
              aria-label="Sem cor (limpar marca-texto e cor da fonte)"
              title="Sem cor"
              className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border border-border-strong text-fg-subtle hover:border-danger hover:text-danger"
            >
              <Ban className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-fg-muted">Cor personalizada</p>
          <QuadradoSaturacaoBrilho
            hsv={hsv}
            onMudar={(parcial) => {
              setHsv((atual) => {
                const novo = { ...atual, ...parcial };
                if (!hexFocado) {
                  setHexDigitado(hsvParaHex(novo).replace(/^#/, "").toUpperCase());
                }
                return novo;
              });
            }}
          />
          <BarraDeMatiz
            hue={hsv.h}
            onMudar={(h) => {
              setHsv((atual) => {
                const novo = { ...atual, h };
                if (!hexFocado) {
                  setHexDigitado(hsvParaHex(novo).replace(/^#/, "").toUpperCase());
                }
                return novo;
              });
            }}
          />

          <div className="flex items-center gap-2">
            <div
              className="h-8 w-8 shrink-0 rounded-md border border-border-strong"
              style={{ backgroundColor: hexAtualDoPicker }}
            />
            <div
              // O foco visual mora aqui, na caixa inteira (ícone "#" + campo
              // de texto), não no <input> sozinho — bug real corrigido: o
              // contorno de foco do navegador desenhava só ao redor do
              // <input>, que é menor e não começa onde a caixa visível
              // começa, deixando o contorno visivelmente por fora/desalinhado
              // da borda e sobrepondo o "#". Ligado por estado (onFocus/
              // onBlur) em vez de `focus-within:` do Tailwind — essa variante
              // não estava gerando regra nenhuma neste projeto (verificado
              // direto no CSS compilado), então o jeito confiável é o mesmo
              // padrão já usado no resto do app pra estado "ativo" (classe
              // condicional no React, sem depender de pseudo-classe do CSS).
              className={cn(
                "flex h-8 flex-1 items-center rounded-md border bg-surface px-2 transition-colors",
                hexFocado ? "border-primary ring-2 ring-primary-soft-bg" : "border-border-strong"
              )}
            >
              <span className="text-sm text-fg-subtle">#</span>
              <input
                value={hexDigitado}
                onChange={(event) => {
                  const valor = event.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6).toUpperCase();
                  setHexDigitado(valor);
                  if (valor.length === 6) {
                    const novoHsv = hexParaHsv("#" + valor);
                    if (novoHsv) setHsv(novoHsv);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    if (hexValido(hexDigitado)) escolher(hexDigitado);
                  }
                }}
                onFocus={() => setHexFocado(true)}
                onBlur={() => {
                  setHexFocado(false);
                  if (hexValido(hexDigitado)) {
                    aplicarHex(hexDigitado);
                  } else if (hexDigitado.length === 0) {
                    setHexDigitado(hexAtualDoPicker.replace(/^#/, "").toUpperCase());
                  }
                }}
                placeholder="RRGGBB"
                maxLength={6}
                aria-label="Código HEX da cor"
                // Nome único por instância (idHex) em vez de um nome fixo —
                // ver comentário em idHex. autoComplete="off" mais os
                // atributos de "ignorar" abaixo cobrem gerenciadores de senha
                // (1Password, LastPass) e o Grammarly, que também injeta a
                // própria sugestão em qualquer campo de texto visível.
                name={`cor-hex-${idHex}`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-1p-ignore="true"
                data-lpignore="true"
                data-form-type="other"
                data-gramm="false"
                data-gramm_editor="false"
                data-enable-grammarly="false"
                className="w-full bg-transparent text-sm text-fg outline-none focus-visible:outline-none placeholder:text-fg-subtle"
              />
            </div>
            <Button
              type="button"
              tamanho="sm"
              className="h-8 px-2.5"
              disabled={!hexValido(hexDigitado)}
              onClick={() => {
                if (hexValido(hexDigitado)) escolher(hexDigitado);
              }}
              aria-label="Aplicar cor personalizada"
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {recentes.length > 0 ? (
          <div>
            <p className="mb-1.5 text-xs font-medium text-fg-muted">Usadas recentemente</p>
            <div className="flex flex-wrap items-center gap-2">
              {recentes.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => escolher(hex)}
                  aria-label={`Aplicar cor ${hex}`}
                  title={hex}
                  className="h-6 w-6 rounded-full border border-border-strong transition-transform hover:scale-110"
                  style={{
                    backgroundColor: modo === "fundo" ? hexParaRgba(hex, ALFA_DESTAQUE) : hex,
                    boxShadow: `inset 0 0 0 1px ${hex}55`,
                  }}
                />
              ))}
            </div>
          </div>
        ) : null}

        <PaletasDeCores modo={modo} hexAtual={hexAtualDoPicker} alfaDoFundo={ALFA_DESTAQUE} aoAplicar={escolher} />
      </PopoverContent>
    </Popover>
  );
}

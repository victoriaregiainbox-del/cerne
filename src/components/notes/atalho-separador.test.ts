import { describe, expect, it, vi } from "vitest";
import type { Editor } from "@tiptap/core";
import type { EditorView } from "@tiptap/pm/view";

import { AtalhoSeparador } from "./atalho-separador";

describe("AtalhoSeparador", () => {
  function setupPlugin(mockRun = vi.fn().mockReturnValue(true)) {
    const mockFocus = vi.fn().mockReturnValue({
      setHorizontalRule: vi.fn().mockReturnValue({
        run: mockRun,
      }),
    });

    const mockEditor = {
      chain: vi.fn().mockReturnValue({
        focus: mockFocus,
      }),
    } as unknown as Editor;

    // Instancia os plugins passando o mock do editor no contexto
    const plugins = AtalhoSeparador.config.addProseMirrorPlugins!.call({
      editor: mockEditor,
      options: {},
      name: "atalhoSeparador",
      type: "extension",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    const plugin = plugins[0];
    const dispararKeyDown = (event: KeyboardEvent) => {
      return plugin.props.handleKeyDown?.call(plugin, {} as EditorView, event);
    };

    return {
      dispararKeyDown,
      mockEditor,
      mockRun,
    };
  }

  function criarEvento(params: {
    code?: string;
    key?: string;
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
    shiftKey?: boolean;
  }) {
    const preventDefault = vi.fn();
    const stopPropagation = vi.fn();

    const event = {
      code: params.code ?? "",
      key: params.key ?? "",
      ctrlKey: !!params.ctrlKey,
      metaKey: !!params.metaKey,
      altKey: !!params.altKey,
      shiftKey: !!params.shiftKey,
      preventDefault,
      stopPropagation,
    } as unknown as KeyboardEvent;

    return { event, preventDefault, stopPropagation };
  }

  it("aciona setHorizontalRule com Ctrl + Shift + Minus", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event, preventDefault, stopPropagation } = criarEvento({
      ctrlKey: true,
      shiftKey: true,
      code: "Minus",
      key: "_",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(true);
    expect(mockRun).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalled();
    expect(stopPropagation).toHaveBeenCalled();
  });

  it("aciona setHorizontalRule com Cmd + Shift + Minus no macOS", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event, preventDefault } = criarEvento({
      metaKey: true,
      shiftKey: true,
      code: "Minus",
      key: "_",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(true);
    expect(mockRun).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalled();
  });

  it("aciona setHorizontalRule com Ctrl + Alt + Minus", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event, preventDefault } = criarEvento({
      ctrlKey: true,
      altKey: true,
      code: "Minus",
      key: "-",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(true);
    expect(mockRun).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalled();
  });

  it("aciona com a tecla de subtração do teclado numérico (NumpadSubtract)", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event, preventDefault } = criarEvento({
      ctrlKey: true,
      shiftKey: true,
      code: "NumpadSubtract",
      key: "-",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(true);
    expect(mockRun).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalled();
  });

  it("aciona se key for '-' mesmo com code diferente (layout internacional)", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event, preventDefault } = criarEvento({
      ctrlKey: true,
      altKey: true,
      code: "Slash",
      key: "-",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(true);
    expect(mockRun).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalled();
  });

  it("não aciona quando apenas Ctrl + Minus é pressionado (protege zoom nativo do navegador)", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event, preventDefault } = criarEvento({
      ctrlKey: true,
      code: "Minus",
      key: "-",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(false);
    expect(mockRun).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
  });

  it("não aciona quando Mod (Ctrl/Cmd) não está pressionado", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event } = criarEvento({
      shiftKey: true,
      code: "Minus",
      key: "_",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(false);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it("não aciona quando outra tecla é pressionada", () => {
    const { dispararKeyDown, mockRun } = setupPlugin();
    const { event } = criarEvento({
      ctrlKey: true,
      shiftKey: true,
      code: "KeyD",
      key: "D",
    });

    const result = dispararKeyDown(event);

    expect(result).toBe(false);
    expect(mockRun).not.toHaveBeenCalled();
  });
});

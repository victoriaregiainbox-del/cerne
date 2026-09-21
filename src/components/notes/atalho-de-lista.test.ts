import { describe, expect, it, vi } from "vitest";
import type { Editor } from "@tiptap/core";
import type { EditorView } from "@tiptap/pm/view";

import { AtalhoDeLista } from "./atalho-de-lista";

describe("AtalhoDeLista", () => {
  function setupPlugin(
    mockBulletRun = vi.fn().mockReturnValue(true),
    mockOrderedRun = vi.fn().mockReturnValue(true)
  ) {
    const mockFocus = vi.fn().mockReturnValue({
      toggleBulletList: vi.fn().mockReturnValue({
        run: mockBulletRun,
      }),
      toggleOrderedList: vi.fn().mockReturnValue({
        run: mockOrderedRun,
      }),
    });

    const mockEditor = {
      chain: vi.fn().mockReturnValue({
        focus: mockFocus,
      }),
    } as unknown as Editor;

    // Instancia os plugins passando o mock do editor no contexto
    const plugins = AtalhoDeLista.config.addProseMirrorPlugins!.call({
      editor: mockEditor,
      options: {},
      name: "atalhoDeLista",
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
      mockBulletRun,
      mockOrderedRun,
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

  describe("Lista com marcadores (Bullet List)", () => {
    it("aciona toggleBulletList com Ctrl + Shift + 8 (padrão Google Docs / Word)", () => {
      const { dispararKeyDown, mockBulletRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit8",
        key: "*",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBulletRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("aciona toggleBulletList com Ctrl + Shift + 5 (padrão Notion)", () => {
      const { dispararKeyDown, mockBulletRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit5",
        key: "%",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBulletRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleBulletList com Cmd + Shift + 8 no macOS", () => {
      const { dispararKeyDown, mockBulletRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        metaKey: true,
        shiftKey: true,
        code: "Digit8",
        key: "*",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBulletRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleBulletList com Ctrl + Alt + 8 (ergonomia Windows)", () => {
      const { dispararKeyDown, mockBulletRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        altKey: true,
        code: "Digit8",
        key: "8",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBulletRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleBulletList com teclado numérico (Numpad8)", () => {
      const { dispararKeyDown, mockBulletRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Numpad8",
        key: "8",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBulletRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Lista numerada (Ordered List)", () => {
    it("aciona toggleOrderedList com Ctrl + Shift + 7 (padrão Google Docs / Word)", () => {
      const { dispararKeyDown, mockOrderedRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit7",
        key: "&",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockOrderedRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("aciona toggleOrderedList com Ctrl + Shift + 6 (padrão Notion)", () => {
      const { dispararKeyDown, mockOrderedRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit6",
        key: "^",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockOrderedRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleOrderedList com Cmd + Shift + 7 no macOS", () => {
      const { dispararKeyDown, mockOrderedRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        metaKey: true,
        shiftKey: true,
        code: "Digit7",
        key: "&",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockOrderedRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleOrderedList com Ctrl + Alt + 7 (ergonomia Windows)", () => {
      const { dispararKeyDown, mockOrderedRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        altKey: true,
        code: "Digit7",
        key: "7",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockOrderedRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleOrderedList com teclado numérico (Numpad7)", () => {
      const { dispararKeyDown, mockOrderedRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Numpad7",
        key: "7",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockOrderedRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Proteção contra ativações acidentais", () => {
    it("não aciona quando a tecla numérica é digitada sem modificadores (digitação normal)", () => {
      const { dispararKeyDown, mockBulletRun, mockOrderedRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        code: "Digit8",
        key: "8",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockBulletRun).not.toHaveBeenCalled();
      expect(mockOrderedRun).not.toHaveBeenCalled();
      expect(preventDefault).not.toHaveBeenCalled();
    });

    it("não aciona quando apenas Ctrl é pressionado sem Shift/Alt", () => {
      const { dispararKeyDown, mockBulletRun, mockOrderedRun } = setupPlugin();
      const { event } = criarEvento({
        ctrlKey: true,
        code: "Digit8",
        key: "8",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockBulletRun).not.toHaveBeenCalled();
      expect(mockOrderedRun).not.toHaveBeenCalled();
    });

    it("não aciona com outras teclas numéricas como 1 (título)", () => {
      const { dispararKeyDown, mockBulletRun, mockOrderedRun } = setupPlugin();
      const { event } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit1",
        key: "!",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockBulletRun).not.toHaveBeenCalled();
      expect(mockOrderedRun).not.toHaveBeenCalled();
    });
  });
});

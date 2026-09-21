import { describe, expect, it, vi } from "vitest";
import type { Editor } from "@tiptap/core";
import type { EditorView } from "@tiptap/pm/view";

import { AtalhosNotion } from "./atalhos-notion";

describe("AtalhosNotion", () => {
  function setupPlugin(options: {
    mockCodeRun?: ReturnType<typeof vi.fn>;
    mockStrikeRun?: ReturnType<typeof vi.fn>;
    mockBlockquoteRun?: ReturnType<typeof vi.fn>;
    mockCodeMirrorRun?: ReturnType<typeof vi.fn>;
    mockUnsetMarksRun?: ReturnType<typeof vi.fn>;
    mockUnsetLinkRun?: ReturnType<typeof vi.fn>;
    mockSetLinkRun?: ReturnType<typeof vi.fn>;
    isLinkActive?: boolean;
    aoAlternarLink?: (editor: Editor) => void;
    aoAbrirColorPicker?: (editor: Editor) => void;
    aoChamarMenuFlutuante?: (editor: Editor) => void;
  } = {}) {
    const mockCodeRun = options.mockCodeRun ?? vi.fn().mockReturnValue(true);
    const mockStrikeRun = options.mockStrikeRun ?? vi.fn().mockReturnValue(true);
    const mockBlockquoteRun = options.mockBlockquoteRun ?? vi.fn().mockReturnValue(true);
    const mockCodeMirrorRun = options.mockCodeMirrorRun ?? vi.fn().mockReturnValue(true);
    const mockUnsetMarksRun = options.mockUnsetMarksRun ?? vi.fn().mockReturnValue(true);
    const mockUnsetLinkRun = options.mockUnsetLinkRun ?? vi.fn().mockReturnValue(true);
    const mockSetLinkRun = options.mockSetLinkRun ?? vi.fn().mockReturnValue(true);

    const mockFocus = vi.fn().mockReturnValue({
      toggleCode: vi.fn().mockReturnValue({ run: mockCodeRun }),
      toggleStrike: vi.fn().mockReturnValue({ run: mockStrikeRun }),
      toggleBlockquote: vi.fn().mockReturnValue({ run: mockBlockquoteRun }),
      insertContent: vi.fn().mockReturnValue({ run: mockCodeMirrorRun }),
      unsetAllMarks: vi.fn().mockReturnValue({ run: mockUnsetMarksRun }),
      unsetLink: vi.fn().mockReturnValue({ run: mockUnsetLinkRun }),
      extendMarkRange: vi.fn().mockReturnValue({
        setLink: vi.fn().mockReturnValue({ run: mockSetLinkRun }),
      }),
    });

    const mockEditor = {
      isActive: vi.fn().mockImplementation((name: string) => {
        if (name === "link") return !!options.isLinkActive;
        return false;
      }),
      chain: vi.fn().mockReturnValue({
        focus: mockFocus,
      }),
    } as unknown as Editor;

    const plugins = AtalhosNotion.config.addProseMirrorPlugins!.call({
      editor: mockEditor,
      options: {
        aoAlternarLink: options.aoAlternarLink,
        aoAbrirColorPicker: options.aoAbrirColorPicker,
        aoChamarMenuFlutuante: options.aoChamarMenuFlutuante,
      },
      name: "atalhosNotion",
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
      mockCodeRun,
      mockStrikeRun,
      mockBlockquoteRun,
      mockCodeMirrorRun,
      mockUnsetMarksRun,
      mockUnsetLinkRun,
      mockSetLinkRun,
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

  describe("Link (Ctrl+K / Cmd+K)", () => {
    it("chama callback aoAlternarLink quando fornecido", () => {
      const mockAoAlternar = vi.fn();
      const { dispararKeyDown, mockEditor } = setupPlugin({ aoAlternarLink: mockAoAlternar });
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        code: "KeyK",
        key: "k",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockAoAlternar).toHaveBeenCalledWith(mockEditor);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("desfaz link se já estiver ativo quando não há callback", () => {
      const { dispararKeyDown, mockUnsetLinkRun } = setupPlugin({ isLinkActive: true });
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        code: "KeyK",
        key: "k",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockUnsetLinkRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("funciona com Cmd+K no macOS", () => {
      const mockAoAlternar = vi.fn();
      const { dispararKeyDown } = setupPlugin({ aoAlternarLink: mockAoAlternar });
      const { event } = criarEvento({
        metaKey: true,
        code: "KeyK",
        key: "k",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockAoAlternar).toHaveBeenCalled();
    });
  });

  describe("Código inline (Ctrl+E / Cmd+E)", () => {
    it("aciona toggleCode com Ctrl + E", () => {
      const { dispararKeyDown, mockCodeRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        code: "KeyE",
        key: "e",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockCodeRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("aciona toggleCode com Cmd + E no macOS", () => {
      const { dispararKeyDown, mockCodeRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        metaKey: true,
        code: "KeyE",
        key: "e",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockCodeRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Tachado (Ctrl+Shift+S / Ctrl+Shift+X)", () => {
    it("aciona toggleStrike com Ctrl + Shift + S", () => {
      const { dispararKeyDown, mockStrikeRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "KeyS",
        key: "S",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockStrikeRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("aciona toggleStrike com Ctrl + Shift + X", () => {
      const { dispararKeyDown, mockStrikeRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "KeyX",
        key: "X",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockStrikeRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Citação (Ctrl+Shift+4 / Cmd+Shift+4)", () => {
    it("aciona toggleBlockquote com Ctrl + Shift + 4", () => {
      const { dispararKeyDown, mockBlockquoteRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit4",
        key: "$",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBlockquoteRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("aciona toggleBlockquote com Ctrl + Alt + 4", () => {
      const { dispararKeyDown, mockBlockquoteRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        altKey: true,
        code: "Digit4",
        key: "4",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBlockquoteRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("aciona toggleBlockquote com Ctrl + Shift + 9", () => {
      const { dispararKeyDown, mockBlockquoteRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "Digit9",
        key: "(",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockBlockquoteRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Bloco de código (Ctrl+Shift+C / Cmd+Shift+C)", () => {
    it("insere bloco de código CodeMirror com Ctrl + Shift + C", () => {
      const { dispararKeyDown, mockCodeMirrorRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "KeyC",
        key: "C",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockCodeMirrorRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("insere bloco de código CodeMirror com Ctrl + Alt + C", () => {
      const { dispararKeyDown, mockCodeMirrorRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        altKey: true,
        code: "KeyC",
        key: "c",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockCodeMirrorRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("NÃO intercepta Ctrl + C comum (preserva a cópia da área de transferência)", () => {
      const { dispararKeyDown, mockCodeMirrorRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        code: "KeyC",
        key: "c",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockCodeMirrorRun).not.toHaveBeenCalled();
      expect(preventDefault).not.toHaveBeenCalled();
    });
  });

  describe("Limpar formatação (Ctrl+\\ / Cmd+\\)", () => {
    it("aciona unsetAllMarks com Ctrl + \\", () => {
      const { dispararKeyDown, mockUnsetMarksRun } = setupPlugin();
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        code: "Backslash",
        key: "\\",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockUnsetMarksRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("aciona unsetAllMarks com Cmd + \\ no macOS", () => {
      const { dispararKeyDown, mockUnsetMarksRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        metaKey: true,
        code: "Backslash",
        key: "\\",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockUnsetMarksRun).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Abrir Pop-up do Seletor de Cores (Ctrl+Alt+H / Alt+Shift+H)", () => {
    it("chama aoAbrirColorPicker com Ctrl + Alt + H", () => {
      const mockAoAbrir = vi.fn();
      const { dispararKeyDown, mockEditor } = setupPlugin({ aoAbrirColorPicker: mockAoAbrir });
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        altKey: true,
        code: "KeyH",
        key: "h",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockAoAbrir).toHaveBeenCalledWith(mockEditor);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("chama aoAbrirColorPicker com Alt + Shift + H", () => {
      const mockAoAbrir = vi.fn();
      const { dispararKeyDown, mockEditor } = setupPlugin({ aoAbrirColorPicker: mockAoAbrir });
      const { event, preventDefault } = criarEvento({
        altKey: true,
        shiftKey: true,
        code: "KeyH",
        key: "h",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockAoAbrir).toHaveBeenCalledWith(mockEditor);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("NÃO aciona aoAbrirColorPicker com Ctrl + Shift + H puro (preserva atalho de aplicação rápida)", () => {
      const mockAoAbrir = vi.fn();
      const { dispararKeyDown } = setupPlugin({ aoAbrirColorPicker: mockAoAbrir });
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        shiftKey: true,
        code: "KeyH",
        key: "h",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockAoAbrir).not.toHaveBeenCalled();
      expect(preventDefault).not.toHaveBeenCalled();
    });
  });

  describe("Chamar / Alternar Menu Flutuante (Ctrl+Alt+M / Alt+M)", () => {
    it("chama aoChamarMenuFlutuante com Ctrl + Alt + M", () => {
      const mockAoChamar = vi.fn();
      const { dispararKeyDown, mockEditor } = setupPlugin({ aoChamarMenuFlutuante: mockAoChamar });
      const { event, preventDefault, stopPropagation } = criarEvento({
        ctrlKey: true,
        altKey: true,
        code: "KeyM",
        key: "m",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockAoChamar).toHaveBeenCalledWith(mockEditor);
      expect(preventDefault).toHaveBeenCalled();
      expect(stopPropagation).toHaveBeenCalled();
    });

    it("chama aoChamarMenuFlutuante com Alt + M", () => {
      const mockAoChamar = vi.fn();
      const { dispararKeyDown, mockEditor } = setupPlugin({ aoChamarMenuFlutuante: mockAoChamar });
      const { event, preventDefault } = criarEvento({
        altKey: true,
        code: "KeyM",
        key: "m",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(true);
      expect(mockAoChamar).toHaveBeenCalledWith(mockEditor);
      expect(preventDefault).toHaveBeenCalled();
    });
  });

  describe("Proteção contra ativações indevidas", () => {
    it("ignora teclas digitadas sem modificadores", () => {
      const { dispararKeyDown, mockCodeRun, mockStrikeRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        code: "KeyK",
        key: "k",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockCodeRun).not.toHaveBeenCalled();
      expect(mockStrikeRun).not.toHaveBeenCalled();
      expect(preventDefault).not.toHaveBeenCalled();
    });

    it("NÃO intercepta Ctrl + S sem Shift (preserva atalho de salvar)", () => {
      const { dispararKeyDown, mockStrikeRun } = setupPlugin();
      const { event, preventDefault } = criarEvento({
        ctrlKey: true,
        code: "KeyS",
        key: "s",
      });

      const result = dispararKeyDown(event);

      expect(result).toBe(false);
      expect(mockStrikeRun).not.toHaveBeenCalled();
      expect(preventDefault).not.toHaveBeenCalled();
    });
  });
});

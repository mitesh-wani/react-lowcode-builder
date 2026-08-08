import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  AddComponentCommand,
  appendHistory,
  createHistoryTree,
  DeleteComponentCommand,
  EditorCommand,
  HistoryTree,
  ResizeComponentCommand,
  UpdatePropsCommand,
} from '../history/Command';
import { Breakpoint, ComponentNode, ComponentType, DropIntent, EditorMode, LayoutProps, PropValue, Workspace } from '../schema/types';
import { createInitialTree, createNode, findNode, removeNode, resolveResponsiveNumber } from '../engine/tree';
import { workspaceSchema } from '../schema/componentSchema';

const STORAGE_KEY = 'canvasforge.workspace.v1';

interface EditorState {
  workspace: Workspace;
  selectedNodeId?: string;
  viewport: Breakpoint;
  editorMode: EditorMode;
  history: HistoryTree;
  activeDrag?: { nodeId?: string; componentType?: ComponentType };
  dropIntent?: DropIntent;
  executeCommand: (command: EditorCommand, selectId?: string) => void;
  addComponent: (type: ComponentType, intent: DropIntent) => void;
  updateProps: (nodeId: string, next: Record<string, PropValue>) => void;
  resizeNode: (nodeId: string, next: LayoutProps) => void;
  deleteNode: (nodeId: string) => void;
  undo: () => void;
  redoBranch: (branchId?: string) => void;
  selectNode: (nodeId?: string) => void;
  setViewport: (viewport: Breakpoint) => void;
  setEditorMode: (mode: EditorMode) => void;
  setActiveDrag: (drag?: EditorState['activeDrag']) => void;
  setDropIntent: (intent?: DropIntent) => void;
  saveLocal: () => void;
  loadLocal: () => void;
  resetWorkspace: () => void;
}

function createWorkspace(): Workspace {
  return {
    id: 'workspace-local',
    name: 'CanvasForge Workspace',
    version: 1,
    layout: createInitialTree(),
    updatedAt: new Date().toISOString(),
  };
}

export const useEditorStore = create<EditorState>()(
  subscribeWithSelector((set, get) => ({
    workspace: createWorkspace(),
    viewport: 'desktop',
    editorMode: 'edit',
    history: createHistoryTree(),

    executeCommand: (command, selectId) => {
      set((state) => ({
        workspace: {
          ...state.workspace,
          layout: command.execute(state.workspace.layout),
          updatedAt: new Date().toISOString(),
        },
        history: appendHistory(state.history, command),
        selectedNodeId: selectId ?? state.selectedNodeId,
      }));
    },

    addComponent: (type, intent) => {
      const node = createNode(type);
      get().executeCommand(new AddComponentCommand(node, intent), node.id);
    },

    updateProps: (nodeId, next) => {
      const node = findNode(get().workspace.layout, nodeId);
      if (!node) return;
      get().executeCommand(new UpdatePropsCommand(nodeId, { ...(node.props ?? {}) }, next), nodeId);
    },

    resizeNode: (nodeId, next) => {
      const node = findNode(get().workspace.layout, nodeId);
      if (!node) return;
      const width = resolveResponsiveNumber(next.width, get().viewport, 6);
      const snapped = Math.max(node.layout?.minWidth ?? 1, Math.min(node.layout?.maxWidth ?? 12, Math.round(width)));
      const responsiveWidth = typeof node.layout?.width === 'object' ? { ...node.layout.width, [get().viewport]: snapped } : { desktop: snapped };
      get().executeCommand(new ResizeComponentCommand(nodeId, { ...(node.layout ?? {}) }, { ...next, width: responsiveWidth }), nodeId);
    },

    deleteNode: (nodeId) => {
      const node = findNode(get().workspace.layout, nodeId);
      if (!node || node.type === 'page') return;

      set((state) => ({
        workspace: {
          ...state.workspace,
          layout: removeNode(state.workspace.layout, nodeId).tree,
          updatedAt: new Date().toISOString(),
        },
        history: appendHistory(state.history, new DeleteComponentCommand(node, { targetId: 'page-1', position: 'inside' })),
        selectedNodeId: state.selectedNodeId === nodeId ? undefined : state.selectedNodeId,
      }));
    },

    undo: () => {
      const { history, workspace } = get();
      const current = history.nodes[history.currentId];
      if (!current.command || !current.parent) return;
      set({
        workspace: { ...workspace, layout: current.command.undo(workspace.layout), updatedAt: new Date().toISOString() },
        history: { ...history, currentId: current.parent },
      });
    },

    redoBranch: (branchId) => {
      const { history, workspace } = get();
      const current = history.nodes[history.currentId];
      const nextId = branchId ?? current.children[current.children.length - 1];
      const next = nextId ? history.nodes[nextId] : undefined;
      if (!next?.command) return;
      set({
        workspace: { ...workspace, layout: next.command.execute(workspace.layout), updatedAt: new Date().toISOString() },
        history: { ...history, currentId: next.id },
      });
    },

    selectNode: (selectedNodeId) => set({ selectedNodeId }),
    setViewport: (viewport) => set({ viewport }),
    setEditorMode: (editorMode) => set({ editorMode, selectedNodeId: editorMode === 'preview' ? undefined : get().selectedNodeId }),
    setActiveDrag: (activeDrag) => set({ activeDrag }),
    setDropIntent: (dropIntent) => set({ dropIntent }),

    saveLocal: () => {
      const workspace = { ...get().workspace, version: get().workspace.version + 1, updatedAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
      set({ workspace });
    },

    loadLocal: () => {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = workspaceSchema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        set({ workspace: parsed.data, selectedNodeId: undefined, history: createHistoryTree() });
      }
    },

    resetWorkspace: () => set({ workspace: createWorkspace(), selectedNodeId: undefined, history: createHistoryTree() }),
  })),
);


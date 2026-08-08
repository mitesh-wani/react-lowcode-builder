import { ComponentNode, DropIntent, LayoutProps, PropValue } from '../schema/types';
import { insertNode, moveNode, removeNode, updateNode } from '../engine/tree';

export interface EditorCommand {
  id: string;
  label: string;
  execute(tree: ComponentNode): ComponentNode;
  undo(tree: ComponentNode): ComponentNode;
}

function commandId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export class AddComponentCommand implements EditorCommand {
  id = commandId('add');
  label: string;

  constructor(
    private readonly node: ComponentNode,
    private readonly intent: DropIntent,
  ) {
    this.label = `Add ${node.type}`;
  }

  execute(tree: ComponentNode) {
    return insertNode(tree, this.node, this.intent);
  }

  undo(tree: ComponentNode) {
    return removeNode(tree, this.node.id).tree;
  }
}

export class DeleteComponentCommand implements EditorCommand {
  id = commandId('delete');
  label = 'Delete component';

  constructor(
    private readonly node: ComponentNode,
    private readonly parentIntent: DropIntent,
  ) {}

  execute(tree: ComponentNode) {
    return removeNode(tree, this.node.id).tree;
  }

  undo(tree: ComponentNode) {
    return insertNode(tree, this.node, this.parentIntent);
  }
}

export class MoveComponentCommand implements EditorCommand {
  id = commandId('move');
  label = 'Move component';

  constructor(
    private readonly nodeId: string,
    private readonly from: DropIntent,
    private readonly to: DropIntent,
  ) {}

  execute(tree: ComponentNode) {
    return moveNode(tree, this.nodeId, this.to);
  }

  undo(tree: ComponentNode) {
    return moveNode(tree, this.nodeId, this.from);
  }
}

export class ResizeComponentCommand implements EditorCommand {
  id = commandId('resize');
  label = 'Resize component';

  constructor(
    private readonly nodeId: string,
    private readonly previous: LayoutProps,
    private readonly next: LayoutProps,
  ) {}

  execute(tree: ComponentNode) {
    return updateNode(tree, this.nodeId, (node) => ({ ...node, layout: { ...node.layout, ...this.next } }));
  }

  undo(tree: ComponentNode) {
    return updateNode(tree, this.nodeId, (node) => ({ ...node, layout: { ...node.layout, ...this.previous } }));
  }
}

export class UpdatePropsCommand implements EditorCommand {
  id = commandId('props');
  label = 'Update properties';

  constructor(
    private readonly nodeId: string,
    private readonly previous: Record<string, PropValue>,
    private readonly next: Record<string, PropValue>,
  ) {}

  execute(tree: ComponentNode) {
    return updateNode(tree, this.nodeId, (node) => ({ ...node, props: { ...node.props, ...this.next } }));
  }

  undo(tree: ComponentNode) {
    return updateNode(tree, this.nodeId, (node) => ({ ...node, props: this.previous }));
  }
}

export interface HistoryNode {
  id: string;
  command?: EditorCommand;
  parent?: string;
  children: string[];
}

export interface HistoryTree {
  rootId: string;
  currentId: string;
  nodes: Record<string, HistoryNode>;
}

export function createHistoryTree(): HistoryTree {
  const rootId = 'history-root';
  return {
    rootId,
    currentId: rootId,
    nodes: {
      [rootId]: { id: rootId, children: [] },
    },
  };
}

export function appendHistory(history: HistoryTree, command: EditorCommand): HistoryTree {
  const node: HistoryNode = { id: command.id, command, parent: history.currentId, children: [] };
  return {
    ...history,
    currentId: node.id,
    nodes: {
      ...history.nodes,
      [node.id]: node,
      [history.currentId]: {
        ...history.nodes[history.currentId],
        children: [...history.nodes[history.currentId].children, node.id],
      },
    },
  };
}

import { ComponentNode, ComponentType, DropIntent, ResponsiveValue, Breakpoint } from '../schema/types';
import { getComponentDefinition } from '../schema/componentSchema';

let sequence = 0;

export function createNode(type: ComponentType): ComponentNode {
  const definition = getComponentDefinition(type);
  sequence += 1;
  return {
    id: `${type}-${Date.now().toString(36)}-${sequence}`,
    type,
    props: { ...definition.defaultProps },
    layout: { ...definition.defaultLayout },
    children: definition.canHaveChildren ? [] : undefined,
  };
}

export function cloneTree<T>(value: T): T {
  return structuredClone(value);
}

export function findNode(root: ComponentNode, id: string): ComponentNode | undefined {
  if (root.id === id) return root;
  for (const child of root.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
}

export function updateNode(root: ComponentNode, id: string, updater: (node: ComponentNode) => ComponentNode): ComponentNode {
  if (root.id === id) {
    return updater(root);
  }
  return {
    ...root,
    children: root.children?.map((child) => updateNode(child, id, updater)),
  };
}

export function removeNode(root: ComponentNode, id: string): { tree: ComponentNode; removed?: ComponentNode } {
  let removed: ComponentNode | undefined;
  const walk = (node: ComponentNode): ComponentNode => ({
    ...node,
    children: node.children
      ?.filter((child) => {
        if (child.id === id) {
          removed = child;
          return false;
        }
        return true;
      })
      .map(walk),
  });
  return { tree: walk(root), removed };
}

export function insertNode(root: ComponentNode, node: ComponentNode, intent: DropIntent): ComponentNode {
  if (intent.position === 'inside') {
    return updateNode(root, intent.targetId, (target) => ({
      ...target,
      children: [...(target.children ?? []), node],
    }));
  }

  const walk = (current: ComponentNode): ComponentNode => {
    const children = current.children ?? [];
    const targetIndex = children.findIndex((child) => child.id === intent.targetId);
    if (targetIndex !== -1) {
      const nextChildren = [...children];
      const offset = intent.position === 'after' ? 1 : 0;
      nextChildren.splice(targetIndex + offset, 0, node);
      return { ...current, children: nextChildren };
    }
    return { ...current, children: children.map(walk) };
  };
  return walk(root);
}

export function moveNode(root: ComponentNode, nodeId: string, intent: DropIntent): ComponentNode {
  if (nodeId === intent.targetId || isDescendant(root, nodeId, intent.targetId)) return root;
  const { tree, removed } = removeNode(root, nodeId);
  return removed ? insertNode(tree, removed, intent) : root;
}

export function isDescendant(root: ComponentNode, parentId: string, maybeChildId: string): boolean {
  const parent = findNode(root, parentId);
  if (!parent) return false;
  return Boolean(findNode({ ...parent, id: `${parent.id}-root-check` }, maybeChildId));
}

export function resolveResponsiveNumber(value: ResponsiveValue<number> | undefined, breakpoint: Breakpoint, fallback: number) {
  if (typeof value === 'number') return value;
  return value?.[breakpoint] ?? value?.desktop ?? fallback;
}

export function createInitialTree(): ComponentNode {
  return {
    id: 'page-1',
    type: 'page',
    props: { title: 'Customer Intake Dashboard' },
    layout: { width: 12, height: 10 },
    children: [
      {
        ...createNode('container'),
        id: 'container-start',
        props: { title: 'Lead details', padding: 16 },
        children: [
          { ...createNode('text'), id: 'text-start', props: { text: 'New customer intake', variant: 'heading' } },
          { ...createNode('input'), id: 'input-name', props: { label: 'Customer name', placeholder: 'Acme Inc.', required: true } },
          { ...createNode('select'), id: 'select-status', props: { label: 'Status', options: ['New', 'Qualified', 'Closed'], required: true } },
          { ...createNode('button'), id: 'button-save', props: { text: 'Save lead', tone: 'primary' } },
        ],
      },
      {
        ...createNode('row'),
        id: 'row-start',
        children: [
          { ...createNode('chart'), id: 'chart-start', props: { title: 'Monthly revenue', kind: 'bar' } },
          { ...createNode('table'), id: 'table-start', props: { title: 'Recent deals', rows: 4 } },
        ],
      },
    ],
  };
}

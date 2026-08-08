import { useMemo } from 'react';
import { resolveDropIntent } from '../../../engine/drag/drop';
import { getComponentDefinition } from '../../../schema/componentSchema';
import { ComponentType, DropIntent } from '../../../schema/types';
import { useEditorStore } from '../../../state/editorStore';
import { moveNode } from '../../../engine/tree';
import { MoveComponentCommand } from '../../../history/Command';
import { CanvasNode } from '../CanvasNode/CanvasNode';

const viewportWidths = {
  desktop: 1120,
  tablet: 768,
  mobile: 375,
};

export function Canvas() {
  const workspace = useEditorStore((state) => state.workspace);
  const viewport = useEditorStore((state) => state.viewport);
  const mode = useEditorStore((state) => state.editorMode);
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const addComponent = useEditorStore((state) => state.addComponent);
  const executeCommand = useEditorStore((state) => state.executeCommand);
  const setDropIntent = useEditorStore((state) => state.setDropIntent);
  const dropIntent = useEditorStore((state) => state.dropIntent);
  const selectNode = useEditorStore((state) => state.selectNode);

  const canvasStyle = useMemo(() => ({ width: mode === 'preview' ? viewportWidths[viewport] : '100%', maxWidth: viewportWidths[viewport] }), [mode, viewport]);

  function resolveIntent(event: React.DragEvent): DropIntent {
    const boxes = [...document.querySelectorAll<HTMLElement>('[data-canvas-node]')].map((element) => ({
      id: element.dataset.canvasNode!,
      canHaveChildren: element.dataset.canHaveChildren === 'true',
      rect: element.getBoundingClientRect(),
    }));
    return resolveDropIntent(event.clientX, event.clientY, boxes) ?? { targetId: 'page-1', position: 'inside' };
  }

  function onDrop(event: React.DragEvent) {
    event.preventDefault();
    const intent = resolveIntent(event);
    const componentType = event.dataTransfer.getData('application/component-type') as ComponentType;
    const nodeId = event.dataTransfer.getData('application/canvas-node');
    if (componentType) {
      addComponent(componentType, intent);
    } else if (nodeId) {
      const from: DropIntent = { targetId: selectedNodeId ?? 'page-1', position: 'after' };
      executeCommand(new MoveComponentCommand(nodeId, from, intent), nodeId);
    }
    setDropIntent(undefined);
  }

  return (
    <main className="canvas-stage">
      <div className="canvas-shell" style={canvasStyle} onClick={() => selectNode(undefined)}>
        <div
          className={`canvas-surface ${mode}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDropIntent(resolveIntent(event));
          }}
          onDragLeave={() => setDropIntent(undefined)}
          onDrop={onDrop}
        >
          {mode === 'edit' && dropIntent ? <DropIndicator intent={dropIntent} /> : null}
          {workspace.layout.children?.map((node) => <CanvasNode key={node.id} node={node} />)}
        </div>
      </div>
    </main>
  );
}

function DropIndicator({ intent }: { intent: DropIntent }) {
  const target = document.querySelector<HTMLElement>(`[data-canvas-node="${intent.targetId}"]`);
  const label = target?.dataset.type ? getComponentDefinition(target.dataset.type as ComponentType).label : 'Page';
  return <div className={`drop-indicator ${intent.position}`}>Drop {intent.position} {label}</div>;
}

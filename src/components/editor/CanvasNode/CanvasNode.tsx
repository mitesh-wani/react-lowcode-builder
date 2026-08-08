import { memo, useMemo, useRef } from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { getComponentDefinition } from '../../../schema/componentSchema';
import { ComponentNode } from '../../../schema/types';
import { RenderComponent } from '../../../engine/renderer/RenderComponent';
import { resolveResponsiveNumber } from '../../../engine/tree';
import { useEditorStore } from '../../../state/editorStore';

interface CanvasNodeProps {
  node: ComponentNode;
}

export const CanvasNode = memo(function CanvasNode({ node }: CanvasNodeProps) {
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const viewport = useEditorStore((state) => state.viewport);
  const mode = useEditorStore((state) => state.editorMode);
  const selectNode = useEditorStore((state) => state.selectNode);
  const resizeNode = useEditorStore((state) => state.resizeNode);
  const deleteNode = useEditorStore((state) => state.deleteNode);
  const setActiveDrag = useEditorStore((state) => state.setActiveDrag);
  const ref = useRef<HTMLDivElement>(null);

  const definition = getComponentDefinition(node.type === 'page' ? 'container' : node.type);
  const width = resolveResponsiveNumber(node.layout?.width, viewport, 12);
  const isSelected = selectedNodeId === node.id && mode === 'edit';
  const style = useMemo(() => ({ gridColumn: `span ${Math.min(12, Math.max(1, width))}` }), [width]);

  function beginResize(event: React.PointerEvent) {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startWidth = width;
    const element = ref.current;
    if (!element) return;
    element.setPointerCapture(event.pointerId);

    const onMove = (moveEvent: PointerEvent) => {
      const deltaUnits = Math.round((moveEvent.clientX - startX) / 48);
      resizeNode(node.id, { ...node.layout, width: startWidth + deltaUnits });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  const content = (
    <RenderComponent node={node}>
      {node.children?.map((child) => <CanvasNode key={child.id} node={child} />)}
      {mode === 'edit' && definition.canHaveChildren && !node.children?.length ? <div className="empty-drop">Drop components here</div> : null}
    </RenderComponent>
  );

  if (mode === 'preview') {
    return <div className="canvas-node preview-node" style={style}>{content}</div>;
  }

  return (
    <div
      className={`canvas-node editable-node ${isSelected ? 'selected' : ''}`}
      data-canvas-node={node.id}
      data-can-have-children={definition.canHaveChildren ? 'true' : 'false'}
      ref={ref}
      style={style}
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        selectNode(node.id);
      }}
      onKeyDown={(event) => {
        if ((event.key === 'Delete' || event.key === 'Backspace') && node.type !== 'page') {
          event.preventDefault();
          deleteNode(node.id);
        }
      }}
    >
      <button
        aria-label={`Move ${definition.label}`}
        className="node-grip"
        draggable
        title="Move"
        onDragStart={(event) => {
          event.dataTransfer.setData('application/canvas-node', node.id);
          event.dataTransfer.effectAllowed = 'move';
          setActiveDrag({ nodeId: node.id });
        }}
        onDragEnd={() => setActiveDrag(undefined)}
      >
        <GripVertical size={14} />
      </button>
      {node.type !== 'page' && isSelected ? (
        <button
          aria-label={`Delete ${definition.label}`}
          className="node-delete"
          title="Delete component"
          onClick={(event) => {
            event.stopPropagation();
            deleteNode(node.id);
          }}
        >
          <Trash2 size={12} />
        </button>
      ) : null}
      <span className="node-label">{definition.label}</span>
      {content}
      <button aria-label="Resize" className="resize-handle" title="Resize" onPointerDown={beginResize} />
    </div>
  );
});

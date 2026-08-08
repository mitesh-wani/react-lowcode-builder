import { SlidersHorizontal } from 'lucide-react';
import { getComponentDefinition } from '../../../schema/componentSchema';
import { PropField, PropValue } from '../../../schema/types';
import { findNode, resolveResponsiveNumber } from '../../../engine/tree';
import { useEditorStore } from '../../../state/editorStore';

export function PropertyPanel() {
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const tree = useEditorStore((state) => state.workspace.layout);
  const viewport = useEditorStore((state) => state.viewport);
  const updateProps = useEditorStore((state) => state.updateProps);
  const resizeNode = useEditorStore((state) => state.resizeNode);
  const selected = selectedNodeId ? findNode(tree, selectedNodeId) : undefined;

  if (!selected) {
    return (
      <aside className="inspector">
        <div className="pane-heading">
          <SlidersHorizontal size={18} />
          <div><strong>Inspector</strong><span>Select a node</span></div>
        </div>
        <div className="empty-state">Choose a canvas item to edit its props, layout, and responsive width.</div>
      </aside>
    );
  }

  const definition = getComponentDefinition(selected.type === 'page' ? 'container' : selected.type);
  const currentWidth = resolveResponsiveNumber(selected.layout?.width, viewport, 12);

  return (
    <aside className="inspector">
      <div className="pane-heading">
        <SlidersHorizontal size={18} />
        <div><strong>{definition.label}</strong><span>{selected.id}</span></div>
      </div>
      <section className="property-section">
        <h3>Properties</h3>
        {definition.propFields.map((field) => (
          <PropertyControl
            field={field}
            key={field.key}
            value={selected.props?.[field.key]}
            onChange={(value) => updateProps(selected.id, { [field.key]: value })}
          />
        ))}
      </section>
      <section className="property-section">
        <h3>Responsive Layout</h3>
        <label className="control">
          <span>Width ({viewport})</span>
          <input
            max={selected.layout?.maxWidth ?? 12}
            min={selected.layout?.minWidth ?? 1}
            type="range"
            value={currentWidth}
            onChange={(event) => resizeNode(selected.id, { ...selected.layout, width: Number(event.target.value) })}
          />
          <output>{currentWidth} / 12</output>
        </label>
        <label className="control">
          <span>Min width</span>
          <input
            min={1}
            max={12}
            type="number"
            value={selected.layout?.minWidth ?? 1}
            onChange={(event) => resizeNode(selected.id, { ...selected.layout, minWidth: Number(event.target.value) })}
          />
        </label>
        <label className="control">
          <span>Max width</span>
          <input
            min={1}
            max={12}
            type="number"
            value={selected.layout?.maxWidth ?? 12}
            onChange={(event) => resizeNode(selected.id, { ...selected.layout, maxWidth: Number(event.target.value) })}
          />
        </label>
      </section>
      <section className="property-section">
        <h3>Schema</h3>
        <pre>{JSON.stringify(selected, null, 2)}</pre>
      </section>
    </aside>
  );
}

function PropertyControl({ field, value, onChange }: { field: PropField; value: PropValue; onChange: (value: PropValue) => void }) {
  const normalized = Array.isArray(value) ? value.join(', ') : value ?? '';
  if (field.kind === 'checkbox') {
    return (
      <label className="control inline">
        <input checked={Boolean(value)} type="checkbox" onChange={(event) => onChange(event.target.checked)} />
        <span>{field.label}</span>
      </label>
    );
  }
  if (field.kind === 'select') {
    return (
      <label className="control">
        <span>{field.label}</span>
        <select value={String(normalized)} onChange={(event) => onChange(event.target.value)}>
          {field.options?.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
    );
  }
  if (field.kind === 'textarea') {
    return (
      <label className="control">
        <span>{field.label}</span>
        <textarea value={String(normalized)} onChange={(event) => onChange(event.target.value)} />
      </label>
    );
  }
  return (
    <label className="control">
      <span>{field.label}</span>
      <input
        type={field.kind}
        value={String(normalized)}
        onChange={(event) => {
          const next = field.kind === 'number' ? Number(event.target.value) : field.key === 'options' || field.key === 'tabs' || field.key === 'steps' ? event.target.value.split(',').map((item) => item.trim()).filter(Boolean) : event.target.value;
          onChange(next);
        }}
      />
    </label>
  );
}

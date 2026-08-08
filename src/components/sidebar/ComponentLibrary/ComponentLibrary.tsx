import { Box, ChartColumn, Columns3, FormInput, LayoutPanelTop, MousePointerClick, Rows3, Table2 } from 'lucide-react';
import { componentDefinitions } from '../../../schema/componentSchema';
import { ComponentDefinition } from '../../../schema/types';
import { useEditorStore } from '../../../state/editorStore';

const icons = {
  Basic: FormInput,
  Layout: LayoutPanelTop,
  Advanced: ChartColumn,
};

export function ComponentLibrary() {
  const groups = componentDefinitions.reduce(
    (acc, definition) => {
      acc[definition.group].push(definition);
      return acc;
    },
    { Basic: [], Layout: [], Advanced: [] } as Record<ComponentDefinition['group'], ComponentDefinition[]>,
  );
  return (
    <aside className="sidebar">
      <div className="pane-heading">
        <MousePointerClick size={18} />
        <div>
          <strong>Components</strong>
          <span>Drag onto canvas</span>
        </div>
      </div>
      {(['Basic', 'Layout', 'Advanced'] as const).map((group) => {
        const Icon = icons[group];
        return (
          <section className="library-group" key={group}>
            <h3><Icon size={15} />{group}</h3>
            <div className="component-list">
              {groups[group]?.map((definition) => <ComponentItem definition={definition} key={definition.type} />)}
            </div>
          </section>
        );
      })}
    </aside>
  );
}

function ComponentItem({ definition }: { definition: ComponentDefinition }) {
  const setActiveDrag = useEditorStore((state) => state.setActiveDrag);
  const Icon = definition.group === 'Layout' ? (definition.type === 'row' ? Rows3 : definition.type === 'column' ? Columns3 : Box) : definition.group === 'Advanced' ? Table2 : FormInput;
  return (
    <button
      className="component-item"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('application/component-type', definition.type);
        event.dataTransfer.effectAllowed = 'copy';
        setActiveDrag({ componentType: definition.type });
      }}
      onDragEnd={() => setActiveDrag(undefined)}
    >
      <Icon size={16} />
      <span>{definition.label}</span>
    </button>
  );
}

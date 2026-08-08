import { Eye, History, Monitor, Redo2, RotateCcw, Save, Smartphone, Tablet, Undo2 } from 'lucide-react';
import { Breakpoint } from '../../../schema/types';
import { useEditorStore } from '../../../state/editorStore';

const breakpoints: { value: Breakpoint; icon: typeof Monitor; label: string }[] = [
  { value: 'desktop', icon: Monitor, label: 'Desktop' },
  { value: 'tablet', icon: Tablet, label: 'Tablet' },
  { value: 'mobile', icon: Smartphone, label: 'Mobile' },
];

export function Toolbar() {
  const viewport = useEditorStore((state) => state.viewport);
  const mode = useEditorStore((state) => state.editorMode);
  const workspace = useEditorStore((state) => state.workspace);
  const history = useEditorStore((state) => state.history);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redoBranch);
  const saveLocal = useEditorStore((state) => state.saveLocal);
  const loadLocal = useEditorStore((state) => state.loadLocal);
  const resetWorkspace = useEditorStore((state) => state.resetWorkspace);
  const setViewport = useEditorStore((state) => state.setViewport);
  const setEditorMode = useEditorStore((state) => state.setEditorMode);
  const current = history.nodes[history.currentId];

  return (
    <header className="toolbar">
      <div className="brand">
        <div className="brand-mark">CF</div>
        <div>
          <strong>CanvasForge</strong>
          <span>v{workspace.version} · JSON UI runtime</span>
        </div>
      </div>
      <div className="toolbar-group segmented">
        {breakpoints.map(({ value, icon: Icon, label }) => (
          <button className={viewport === value ? 'active' : ''} key={value} title={label} onClick={() => setViewport(value)}>
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="toolbar-group segmented">
        <button className={mode === 'edit' ? 'active' : ''} onClick={() => setEditorMode('edit')}>Edit</button>
        <button className={mode === 'preview' ? 'active' : ''} onClick={() => setEditorMode('preview')}><Eye size={16} />Preview</button>
      </div>
      <div className="toolbar-spacer" />
      <div className="toolbar-group">
        <button title="Undo" onClick={undo}><Undo2 size={16} /></button>
        <button title="Redo latest branch" onClick={() => redo()}><Redo2 size={16} /></button>
        <button title="Save locally" onClick={saveLocal}><Save size={16} />Save</button>
        <button title="Load local save" onClick={loadLocal}><History size={16} />Load</button>
        <button title="Reset workspace" onClick={resetWorkspace}><RotateCcw size={16} /></button>
      </div>
      {current && current.children.length > 0 ? (
        <div className="history-branch">{`${current.children.length} redo branch${current.children.length > 1 ? 'es' : ''}`}</div>
      ) : null}
    </header>
  );
}

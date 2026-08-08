import { Canvas } from './components/editor/Canvas/Canvas';
import { Toolbar } from './components/editor/Toolbar/Toolbar';
import { PropertyPanel } from './components/inspector/PropertyPanel/PropertyPanel';
import { ComponentLibrary } from './components/sidebar/ComponentLibrary/ComponentLibrary';
import { useEditorStore } from './state/editorStore';

export function App() {
  const mode = useEditorStore((state) => state.editorMode);

  return (
    <div className={`app ${mode}`}>
      <Toolbar />
      <div className="workspace-grid">
        {mode === 'edit' ? <ComponentLibrary /> : null}
        <Canvas />
        {mode === 'edit' ? <PropertyPanel /> : null}
      </div>
    </div>
  );
}

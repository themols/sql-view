import { useState, useEffect } from 'react';
import useStore from './store/useStore';
import useThemeStore from './store/useThemeStore';
import ProjectList from './components/ProjectList';
import Designer from './components/Designer';
import ImportModal from './components/ImportModal';
import ExportModal from './components/ExportModal';

export default function App() {
  const { activeProjectId, projects, initStaticIndex } = useStore();
  const activeProject = projects.find(p => p.id === activeProjectId);
  const [showImport, setShowImport] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const theme = useThemeStore(s => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => { initStaticIndex(); }, []);

  if (!activeProject) {
    return <ProjectList onImport={() => setShowImport(true)} />;
  }

  return (
    <>
      <Designer
        onExport={() => setShowExport(true)}
        onImport={() => setShowImport(true)}
      />
      {showImport && <ImportModal onClose={() => setShowImport(false)} />}
      {showExport && <ExportModal onClose={() => setShowExport(false)} />}
    </>
  );
}

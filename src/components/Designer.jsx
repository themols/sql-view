import { useState, useRef, useCallback, useEffect } from 'react';
import useStore from '../store/useStore';
import { DATABASE_TYPES } from '../data/datatypes';
import TableCard from './TableCard';
import RelationLines from './RelationLines';
import TableEditor from './TableEditor';
import ThemeToggle from './ThemeToggle';
import Sidebar from './Sidebar';
import TableInspector from './TableInspector';

export default function Designer({ onExport, onImport }) {
  const { projects, activeProjectId, setActiveProject, addTable, moveTable, addRelation, saveStatic } = useStore();
  const project = projects.find(p => p.id === activeProjectId);
  const canvasRef = useRef(null);
  const [editingTable, setEditingTable] = useState(null);
  const [inspectTable, setInspectTable] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [zoom, setZoom] = useState(1);
  const [connectMode, setConnectMode] = useState(null);
  const [saved, setSaved] = useState(false);

  const handleAddTable = () => {
    const x = (-pan.x + 400) / zoom;
    const y = (-pan.y + 200) / zoom;
    const id = addTable('new_table', Math.round(x), Math.round(y));
    setEditingTable(id);
  };

  const handleCanvasMouseDown = (e) => {
    if (e.target === canvasRef.current || e.target.classList.contains('canvas-inner')) {
      setIsPanning(true);
      panStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    }
  };

  const handleCanvasMouseMove = useCallback((e) => {
    if (!isPanning) return;
    setPan({
      x: panStart.current.panX + (e.clientX - panStart.current.x),
      y: panStart.current.panY + (e.clientY - panStart.current.y),
    });
  }, [isPanning]);

  const handleCanvasMouseUp = useCallback(() => setIsPanning(false), []);

  useEffect(() => {
    window.addEventListener('mousemove', handleCanvasMouseMove);
    window.addEventListener('mouseup', handleCanvasMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleCanvasMouseMove);
      window.removeEventListener('mouseup', handleCanvasMouseUp);
    };
  }, [handleCanvasMouseMove, handleCanvasMouseUp]);

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom(z => Math.min(2, Math.max(0.3, z - e.deltaY * 0.001)));
  };

  const handleColumnClick = (tableId, columnId) => {
    if (!connectMode) return;
    if (!connectMode.sourceTableId) {
      setConnectMode({ sourceTableId: tableId, sourceColumnId: columnId });
    } else {
      if (tableId !== connectMode.sourceTableId) {
        addRelation(connectMode.sourceTableId, connectMode.sourceColumnId, tableId, columnId);
      }
      setConnectMode(null);
    }
  };

  const handleAutoAlign = () => {
    if (!project.tables.length) return;
    const GAP = 1;
    let x = 0;
    for (const t of project.tables) {
      const el = document.querySelector(`.table-card[data-tid="${t.id}"]`);
      const w = el ? el.offsetWidth : 200;
      moveTable(t.id, x, 0);
      x += w + GAP;
    }
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  const handleSaveStatic = () => {
    const ok = saveStatic();
    setSaved(ok ? 'ok' : 'fail');
    setTimeout(() => setSaved(false), 2500);
  };

  if (!project) return null;

  return (
    <div className="designer">
      <div className="toolbar">
        <button className="btn-back" onClick={() => setActiveProject(null)} title="Back to projects">← Projects</button>
        <span className="toolbar-title">{project.name}</span>
        <span className="db-badge">{DATABASE_TYPES[project.dbType]?.label}</span>
        <div className="toolbar-spacer" />
        <button onClick={handleAddTable}>+ Table</button>
        <button
          className={connectMode ? 'btn-active' : ''}
          onClick={() => setConnectMode(connectMode ? null : {})}
        >
          {connectMode ? (connectMode.sourceTableId ? '🔗 Target...' : '🔗 Source...') : '🔗 Relation'}
        </button>
        <button onClick={() => { setPan({ x: 0, y: 0 }); setZoom(1); }}>⊞ Reset</button>
        <button onClick={handleAutoAlign} title="Align tables side by side">▤ Align</button>
        <button onClick={onImport}>📥 Import</button>
        <button onClick={onExport}>📤 Export</button>
        <button onClick={handleSaveStatic} className={saved === 'ok' ? 'btn-saved' : saved === 'fail' ? 'btn-error' : ''}>
          {saved === 'ok' ? '✓ Saved' : saved === 'fail' ? '✗ Error' : '💾 Static'}
        </button>
        <span className="zoom-label">{Math.round(zoom * 100)}%</span>
        <ThemeToggle />
      </div>

      <div className="designer-body">
        <Sidebar onInspectTable={setInspectTable} />

        <div
          className="canvas"
          ref={canvasRef}
          onMouseDown={handleCanvasMouseDown}
          onWheel={handleWheel}
        >
          <div
            className="canvas-inner"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
            }}
          >
            <RelationLines project={project} zoom={zoom} />
            {project.tables.map(table => (
              <TableCard
                key={table.id}
                table={table}
                dbType={project.dbType}
                onEdit={() => setEditingTable(table.id)}
                onMove={(x, y) => moveTable(table.id, x, y)}
                connectMode={!!connectMode}
                onColumnClick={(colId) => handleColumnClick(table.id, colId)}
                zoom={zoom}
              />
            ))}
          </div>
        </div>
      </div>

      {editingTable && (
        <TableEditor tableId={editingTable} onClose={() => setEditingTable(null)} />
      )}
      {inspectTable && (
        <TableInspector tableId={inspectTable} onClose={() => setInspectTable(null)} />
      )}
    </div>
  );
}

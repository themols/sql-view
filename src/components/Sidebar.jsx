import { useState } from 'react';
import useStore from '../store/useStore';

export default function Sidebar({ onInspectTable }) {
  const { projects, activeProjectId } = useStore();
  const project = projects.find(p => p.id === activeProjectId);
  const [filter, setFilter] = useState('');

  if (!project) return null;

  const filtered = project.tables.filter(t => t.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <span>Tables ({project.tables.length})</span>
      </div>
      {project.tables.length > 5 && (
        <input
          className="sidebar-filter"
          placeholder="Filter..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      )}
      <div className="sidebar-list">
        {filtered.map(t => (
          <div key={t.id} className="sidebar-item" onClick={() => onInspectTable(t.id)}>
            <span className="sidebar-icon">📄</span>
            <span className="sidebar-name">{t.name}</span>
            <span className="sidebar-count">{t.columns.length}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

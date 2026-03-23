import { useState, useRef } from 'react';
import useStore from '../store/useStore';
import { DATABASE_TYPES } from '../data/datatypes';
import ThemeToggle from './ThemeToggle';
import SearchSelect from './SearchSelect';

export default function ProjectList({ onImport }) {
  const staticProjects = useStore(s => s.staticIndex);
  const { projects, createProject, setActiveProject, deleteProject, loadStatic, loadStaticFile } = useStore();
  const [name, setName] = useState('');
  const [dbType, setDbType] = useState('mysql');
  const fileRef = useRef();

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    createProject(name.trim(), dbType);
    setName('');
  };

  const handleLoadFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    loadStaticFile(file);
    e.target.value = '';
  };

  return (
    <div className="project-list-page">
      <div className="project-list-container">
        <h1>🗄️ SQL Designer</h1>
        <p className="subtitle">Visual Database Schema Designer <ThemeToggle /></p>

        <form onSubmit={handleCreate} className="create-form">
          <h2>New Project</h2>
          <div className="form-row">
            <input type="text" placeholder="Project name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-row">
            <SearchSelect
              value={dbType}
              onChange={setDbType}
              options={Object.entries(DATABASE_TYPES).map(([key, db]) => ({ value: key, label: db.label }))}
              placeholder="Select database..."
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">Create Project</button>
            <button type="button" className="btn-secondary" onClick={onImport}>Import SQL/XML</button>
            <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>📂 Load Static</button>
            <input type="file" ref={fileRef} accept=".json" onChange={handleLoadFile} hidden />
          </div>
        </form>

        {staticProjects.length > 0 && (
          <div className="existing-projects">
            <h2>💾 Static Projects</h2>
            <div className="project-grid">
              {staticProjects.map(sp => (
                <div key={sp.file || sp.id} className="project-card static-card" onClick={() => loadStatic(sp.file)}>
                  <div className="project-card-header">
                    <span className="project-name">{sp.name}</span>
                  </div>
                  <div className="project-meta">
                    <span className="db-badge">{DATABASE_TYPES[sp.dbType]?.label || sp.dbType}</span>
                    <span className="static-badge">static</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {projects.length > 0 && (
          <div className="existing-projects">
            <h2>Projects in Session</h2>
            <div className="project-grid">
              {projects.map(p => (
                <div key={p.id} className="project-card" onClick={() => setActiveProject(p.id)}>
                  <div className="project-card-header">
                    <span className="project-name">{p.name}</span>
                    <button className="btn-delete" onClick={e => { e.stopPropagation(); deleteProject(p.id); }} title="Delete">×</button>
                  </div>
                  <div className="project-meta">
                    <span className="db-badge">{DATABASE_TYPES[p.dbType]?.label || p.dbType}</span>
                    <span>{p.tables.length} tables</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

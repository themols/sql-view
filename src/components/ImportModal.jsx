import { useState, useRef } from 'react';
import useStore from '../store/useStore';
import { xmlToProject, parseSQLToProject, parseGenericXML } from '../utils/xmlSerializer';
import { DATABASE_TYPES } from '../data/datatypes';
import SearchSelect from './SearchSelect';

export default function ImportModal({ onClose }) {
  const { loadProject } = useStore();
  const [mode, setMode] = useState('file');
  const [text, setText] = useState('');
  const [format, setFormat] = useState('sql');
  const [dbType, setDbType] = useState('mysql');
  const [error, setError] = useState('');
  const fileRef = useRef();

  const doImport = (content, fmt, db) => {
    try {
      if (fmt === 'xml-designer') return xmlToProject(content);
      if (fmt === 'xml') return parseGenericXML(content);
      return parseSQLToProject(content, db);
    } catch (e) { throw e; }
  };

  const mergeProjects = (projects) => {
    if (!projects.length) return null;
    const base = { ...projects[0] };
    for (let i = 1; i < projects.length; i++) {
      const p = projects[i];
      const offsetX = base.tables.length * 320;
      for (const t of p.tables) {
        t.x += offsetX;
        base.tables.push(t);
      }
      base.relations.push(...p.relations);
      if (p.tableData) {
        if (!base.tableData) base.tableData = {};
        Object.assign(base.tableData, p.tableData);
      }
    }
    return base;
  };

  const detectFormat = (content, filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'sql') return 'sql';
    if (ext === 'xml') {
      if (content.includes('<sql-designer') || content.includes('<project')) return 'xml-designer';
      return 'xml';
    }
    if (content.trimStart().startsWith('<')) {
      if (content.includes('<sql-designer') || content.includes('<project')) return 'xml-designer';
      return 'xml';
    }
    return 'sql';
  };

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setError('');

    const results = [];
    let loaded = 0;

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const content = ev.target.result;
          const fmt = detectFormat(content, file.name);
          const project = doImport(content, fmt, dbType);
          if (project?.tables?.length) {
            project.name = file.name.replace(/\.\w+$/, '');
            results.push(project);
          }
        } catch (err) {
          setError(prev => prev ? prev + '\n' + `${file.name}: ${err.message}` : `${file.name}: ${err.message}`);
        }
        loaded++;
        if (loaded === files.length && results.length) {
          const merged = results.length === 1 ? results[0] : mergeProjects(results);
          if (results.length > 1) merged.name = `Import (${results.length} files)`;
          loadProject(merged);
          onClose();
        }
      };
      reader.readAsText(file);
    });
    e.target.value = '';
  };

  const handlePasteImport = () => {
    setError('');
    try {
      const fmt = format === 'xml' ? (text.includes('<sql-designer') || text.includes('<project') ? 'xml-designer' : 'xml') : format;
      const project = doImport(text, fmt, dbType);
      if (!project?.tables?.length) { setError('No tables found.'); return; }
      loadProject(project);
      onClose();
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="modal-overlay modal-fullscreen">
      <div className="modal modal-full">
        <div className="modal-header">
          <h2>📥 Import</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="import-modes">
            <button className={mode === 'file' ? 'active' : ''} onClick={() => setMode('file')}>📁 Files</button>
            <button className={mode === 'paste' ? 'active' : ''} onClick={() => setMode('paste')}>📋 Paste</button>
          </div>

          <div className="form-row">
            <label>Database (for SQL):</label>
            <SearchSelect
              value={dbType}
              onChange={setDbType}
              options={Object.entries(DATABASE_TYPES).map(([key, db]) => ({ value: key, label: db.label }))}
              placeholder="Select database..."
            />
          </div>

          {mode === 'file' && (
            <div className="import-file-zone" onClick={() => fileRef.current?.click()}>
              <input type="file" ref={fileRef} accept=".xml,.sql,.txt" multiple onChange={handleFiles} hidden />
              <span className="import-file-icon">📂</span>
              <span>Click to select one or more .sql / .xml files</span>
              <span className="import-hint">SQL → schema + data &nbsp;|&nbsp; XML Designer → project &nbsp;|&nbsp; XML genérico → tables + data</span>
            </div>
          )}

          {mode === 'paste' && (
            <>
              <div className="format-selector">
                <button className={format === 'sql' ? 'active' : ''} onClick={() => setFormat('sql')}>SQL</button>
                <button className={format === 'xml' ? 'active' : ''} onClick={() => setFormat('xml')}>XML</button>
              </div>
              <textarea
                className="import-textarea"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={format === 'xml' ? 'Paste XML here (designer or generic)...' : 'Paste SQL (CREATE TABLE) here...'}
                rows={18}
              />
              <div className="modal-actions">
                <button className="btn-primary" onClick={handlePasteImport} disabled={!text.trim()}>Import</button>
              </div>
            </>
          )}

          {error && <div className="error-msg" style={{ whiteSpace: 'pre-line' }}>{error}</div>}
        </div>
      </div>
    </div>
  );
}

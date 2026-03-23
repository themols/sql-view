import { useState, useMemo } from 'react';
import useStore from '../store/useStore';
import { generateSQL } from '../utils/sqlGenerator';
import { projectToXML } from '../utils/xmlSerializer';
import { DATABASE_TYPES, getAllTypes } from '../data/datatypes';
import { saveAs } from 'file-saver';

const isTextType = (typeName, dbKey) => {
  const all = getAllTypes(dbKey);
  const found = all.find(t => t.label === typeName || t.sql === typeName);
  if (found) return found.quote === "'";
  return /CHAR|TEXT|STRING|CLOB|VARCHAR|NCHAR|NVARCHAR|NTEXT|XML|JSON|UUID|ENUM|SET/i.test(typeName);
};

const csvVal = (val, isText) => {
  const s = String(val ?? '');
  if (isText) return '"' + s.replace(/"/g, '') + '"';
  return s.includes(',') || s.includes('\n') ? '"' + s.replace(/"/g, '') + '"' : s;
};

const buildTableCSV = (table, rows, dbKey) => {
  const cols = table.columns;
  const textFlags = cols.map(c => isTextType(c.type, dbKey));
  const header = cols.map((c, i) => csvVal(c.name, textFlags[i])).join(',');
  const lines = rows.map(r => cols.map((c, i) => csvVal(r[c.name], textFlags[i])).join(','));
  return header + '\n' + lines.join('\n');
};

export default function ExportModal({ onClose }) {
  const { projects, activeProjectId, tableData } = useStore();
  const project = projects.find(p => p.id === activeProjectId);
  const [format, setFormat] = useState('sql');

  const output = useMemo(() => {
    if (!project) return '';
    if (format === 'sql') return generateSQL(project);
    if (format === 'xml') return projectToXML(project);
    const td = tableData[project.id] || {};
    return project.tables.map(t => {
      const rows = td[t.id] || [];
      return `-- ${t.name} (${rows.length} rows)\n` + buildTableCSV(t, rows, project.dbType);
    }).join('\n\n');
  }, [project, format, tableData]);

  const handleDownload = () => {
    if (format === 'csv') {
      const td = tableData[project.id] || {};
      project.tables.forEach(t => {
        const rows = td[t.id] || [];
        const csv = buildTableCSV(t, rows, project.dbType);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        saveAs(blob, `${t.name}.csv`);
      });
      return;
    }
    const ext = format;
    const mime = format === 'xml' ? 'text/xml' : 'text/plain';
    const blob = new Blob([output], { type: `${mime};charset=utf-8` });
    saveAs(blob, `${project.name}.${ext}`);
  };

  const handleCopy = () => navigator.clipboard.writeText(output);

  if (!project) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Export - {project.name}</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="format-selector">
            <button className={format === 'sql' ? 'active' : ''} onClick={() => setFormat('sql')}>SQL</button>
            <button className={format === 'xml' ? 'active' : ''} onClick={() => setFormat('xml')}>XML</button>
            <button className={format === 'csv' ? 'active' : ''} onClick={() => setFormat('csv')}>CSV</button>
          </div>
          <textarea className="export-textarea" value={output} readOnly rows={20} />
          <div className="modal-actions">
            <button className="btn-primary" onClick={handleDownload}>
              {format === 'csv' ? `📥 Download ${project.tables.length} CSV` : `📥 Download .${format}`}
            </button>
            <button className="btn-secondary" onClick={handleCopy}>📋 Copy</button>
          </div>
        </div>
      </div>
    </div>
  );
}

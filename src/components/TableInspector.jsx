import { useState } from 'react';
import useStore from '../store/useStore';

export default function TableInspector({ tableId, onClose }) {
  const { projects, activeProjectId, getTableRows, addTableRow, updateTableRow, deleteTableRow } = useStore();
  const project = projects.find(p => p.id === activeProjectId);
  const table = project?.tables.find(t => t.id === tableId);
  const [tab, setTab] = useState('structure');

  if (!table) return null;

  const rows = getTableRows(tableId);
  const relations = project.relations.filter(r => r.sourceTableId === tableId || r.targetTableId === tableId);

  return (
    <div className="modal-overlay modal-fullscreen">
      <div className="modal modal-full">
        <div className="modal-header">
          <h2>📋 {table.name}</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="editor-tabs">
          <button className={tab === 'structure' ? 'active' : ''} onClick={() => setTab('structure')}>Structure</button>
          <button className={tab === 'data' ? 'active' : ''} onClick={() => setTab('data')}>Data ({rows.length})</button>
        </div>
        <div className="modal-body">
          {tab === 'structure' && <StructureView table={table} relations={relations} project={project} />}
          {tab === 'data' && <DataView table={table} tableId={tableId} rows={rows} addTableRow={addTableRow} updateTableRow={updateTableRow} deleteTableRow={deleteTableRow} />}
        </div>
      </div>
    </div>
  );
}

function StructureView({ table, relations, project }) {
  return (
    <div>
      <h3 className="inspect-section">Columns</h3>
      <div className="inspect-table-wrap">
        <table className="inspect-table">
          <thead>
            <tr><th>Name</th><th>Type</th><th>Size</th><th>Null</th><th>AI</th><th>Default</th><th>Keys</th></tr>
          </thead>
          <tbody>
            {table.columns.map(c => {
              const keyBadges = [];
              if (c.primaryKey) keyBadges.push('PK');
              if (c.unique) keyBadges.push('UQ');
              table.keys.forEach(k => { if (k.columns.includes(c.name)) keyBadges.push(k.type); });
              const fks = relations.filter(r => (r.sourceTableId === table.id && r.sourceColumnId === c.id) || (r.targetTableId === table.id && r.targetColumnId === c.id));
              if (fks.length) keyBadges.push('FK');
              return (
                <tr key={c.id}>
                  <td className="col-name-cell">{c.primaryKey && '🔑 '}{c.name}</td>
                  <td>{c.type}</td>
                  <td>{c.size || '-'}</td>
                  <td>{c.nullable ? '✓' : '✗'}</td>
                  <td>{c.autoIncrement ? '✓' : ''}</td>
                  <td className="col-default-cell">{c.defaultValue || '-'}</td>
                  <td>{keyBadges.map((b, i) => <span key={i} className="key-badge">{b}</span>)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {table.keys.length > 0 && (
        <>
          <h3 className="inspect-section">Keys / Indexes</h3>
          <div className="inspect-table-wrap">
            <table className="inspect-table">
              <thead><tr><th>Type</th><th>Name</th><th>Columns</th></tr></thead>
              <tbody>
                {table.keys.map(k => (
                  <tr key={k.id}><td><span className="key-badge">{k.type}</span></td><td>{k.name || '-'}</td><td>{k.columns.join(', ')}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {relations.length > 0 && (
        <>
          <h3 className="inspect-section">Relations (FK)</h3>
          <div className="inspect-table-wrap">
            <table className="inspect-table">
              <thead><tr><th>From</th><th></th><th>To</th></tr></thead>
              <tbody>
                {relations.map(r => {
                  const st = project.tables.find(t => t.id === r.sourceTableId);
                  const tt = project.tables.find(t => t.id === r.targetTableId);
                  const sc = st?.columns.find(c => c.id === r.sourceColumnId);
                  const tc = tt?.columns.find(c => c.id === r.targetColumnId);
                  return <tr key={r.id}><td>{st?.name}.{sc?.name}</td><td>→</td><td>{tt?.name}.{tc?.name}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

const PAGE_SIZE = 30;

function DataView({ table, tableId, rows, addTableRow, updateTableRow, deleteTableRow }) {
  const cols = table.columns;
  const [editCell, setEditCell] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);

  const setFilter = (colName, val) => {
    setFilters(f => ({ ...f, [colName]: val }));
    setPage(0);
  };

  const filtered = rows.map((row, ri) => ({ row, ri })).filter(({ row }) =>
    Object.entries(filters).every(([col, val]) =>
      !val || String(row[col] ?? '').toLowerCase().includes(val.toLowerCase())
    )
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const hasFilters = Object.values(filters).some(v => v);

  const handleAdd = () => {
    const row = {};
    cols.forEach(c => { row[c.name] = ''; });
    addTableRow(tableId, row);
    setPage(Math.floor(rows.length / PAGE_SIZE));
  };

  const startEdit = (ri, colName, val) => {
    setEditCell({ ri, col: colName });
    setEditVal(val || '');
  };

  const commitEdit = () => {
    if (!editCell) return;
    const row = { ...rows[editCell.ri], [editCell.col]: editVal };
    updateTableRow(tableId, editCell.ri, row);
    setEditCell(null);
  };

  return (
    <div>
      <div className="data-toolbar">
        <button className="btn-add" onClick={handleAdd}>+ Add Row</button>
        <span className="data-total">
          {hasFilters ? `${filtered.length} / ${rows.length}` : rows.length} rows
        </span>
        {hasFilters && <button className="btn-clear-filters" onClick={() => setFilters({})}>✕ Clear filters</button>}
      </div>
      <div className="inspect-table-wrap">
        <table className="inspect-table data-table">
          <thead>
            <tr>
              <th className="row-num">#</th>
              {cols.map(c => <th key={c.id}>{c.name}</th>)}
              <th></th>
            </tr>
            <tr className="filter-row">
              <th></th>
              {cols.map(c => (
                <th key={c.id}>
                  <input
                    className="filter-input"
                    placeholder="filter..."
                    value={filters[c.name] || ''}
                    onChange={e => setFilter(c.name, e.target.value)}
                  />
                </th>
              ))}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 && (
              <tr><td colSpan={cols.length + 2} className="empty-data">{rows.length ? 'No matching rows.' : 'No data. Click "+ Add Row" to insert.'}</td></tr>
            )}
            {paged.map(({ row, ri }) => (
              <tr key={ri}>
                <td className="row-num">{ri + 1}</td>
                {cols.map(c => {
                  const isEditing = editCell?.ri === ri && editCell?.col === c.name;
                  return (
                    <td key={c.id} className="data-cell" onDoubleClick={() => startEdit(ri, c.name, row[c.name])}>
                      {isEditing ? (
                        <input
                          className="data-input"
                          value={editVal}
                          onChange={e => setEditVal(e.target.value)}
                          onBlur={commitEdit}
                          onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditCell(null); }}
                          autoFocus
                        />
                      ) : (
                        <span className="data-val">{row[c.name] ?? ''}</span>
                      )}
                    </td>
                  );
                })}
                <td><button className="btn-delete-sm" onClick={() => deleteTableRow(tableId, ri)}>×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="data-pagination">
          <button disabled={page === 0} onClick={() => setPage(0)}>«</button>
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>‹</button>
          <span className="page-info">{page + 1} / {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>›</button>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(totalPages - 1)}>»</button>
        </div>
      )}
    </div>
  );
}

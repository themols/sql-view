import { useState } from 'react';
import useStore from '../store/useStore';
import { DATABASE_TYPES, getAllTypes } from '../data/datatypes';
import SearchSelect from './SearchSelect';

export default function TableEditor({ tableId, onClose }) {
  const { projects, activeProjectId, updateTable, removeTable, addColumn, updateColumn, removeColumn, moveColumn, addKey, updateKey, removeKey, addRelation, removeRelation } = useStore();
  const project = projects.find(p => p.id === activeProjectId);
  const table = project?.tables.find(t => t.id === tableId);
  const [tab, setTab] = useState('columns');

  if (!table || !project) return null;

  const allTypes = getAllTypes(project.dbType);
  const dbGroups = DATABASE_TYPES[project.dbType]?.groups || [];

  return (
    <div className="editor-panel">
      <div className="editor-header">
        <input
          className="table-name-input"
          value={table.name}
          onChange={e => updateTable(tableId, { name: e.target.value })}
          placeholder="Table name"
        />
        <button className="btn-close" onClick={onClose}>×</button>
      </div>

      <div className="editor-tabs">
        {['columns', 'keys', 'relations'].map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="editor-body">
        {tab === 'columns' && (
          <ColumnsTab
            table={table}
            tableId={tableId}
            dbGroups={dbGroups}
            allTypes={allTypes}
            addColumn={addColumn}
            updateColumn={updateColumn}
            removeColumn={removeColumn}
            moveColumn={moveColumn}
          />
        )}
        {tab === 'keys' && (
          <KeysTab table={table} tableId={tableId} addKey={addKey} updateKey={updateKey} removeKey={removeKey} />
        )}
        {tab === 'relations' && (
          <RelationsTab
            table={table}
            tableId={tableId}
            project={project}
            addRelation={addRelation}
            removeRelation={removeRelation}
          />
        )}
      </div>

      <div className="editor-footer">
        <textarea
          placeholder="Table comment..."
          value={table.comment}
          onChange={e => updateTable(tableId, { comment: e.target.value })}
          rows={2}
        />
        <button className="btn-danger" onClick={() => { removeTable(tableId); onClose(); }}>
          Delete Table
        </button>
      </div>
    </div>
  );
}

function ColumnsTab({ table, tableId, dbGroups, allTypes, addColumn, updateColumn, removeColumn, moveColumn }) {
  const defaultType = allTypes[0]?.sql || '';

  const typeGrouped = dbGroups.map(g => ({
    label: g.label,
    color: g.color,
    items: g.types.map(t => ({ value: t.sql, label: t.label })),
  }));

  return (
    <div className="columns-tab">
      <button className="btn-add" onClick={() => addColumn(tableId, { name: 'new_column', type: defaultType })}>
        + Add Column
      </button>
      {table.columns.map((col, idx) => (
        <div key={col.id} className="column-editor">
          <div className="col-editor-row">
            <div className="col-editor-move">
              <button disabled={idx === 0} onClick={() => moveColumn(tableId, idx, idx - 1)}>▲</button>
              <button disabled={idx === table.columns.length - 1} onClick={() => moveColumn(tableId, idx, idx + 1)}>▼</button>
            </div>
            <input
              className="col-name-input"
              value={col.name}
              onChange={e => updateColumn(tableId, col.id, { name: e.target.value })}
              placeholder="Column name"
            />
            <SearchSelect
              className="ss-type"
              value={col.type}
              onChange={val => updateColumn(tableId, col.id, { type: val })}
              options={typeGrouped}
              placeholder="-- type --"
              grouped
            />
            <input
              className="col-size-input"
              value={col.size}
              onChange={e => updateColumn(tableId, col.id, { size: e.target.value })}
              placeholder="Size"
              style={{ width: 60 }}
            />
            <button className="btn-delete-sm" onClick={() => removeColumn(tableId, col.id)} title="Remove">×</button>
          </div>
          <div className="col-editor-flags">
            <label><input type="checkbox" checked={col.primaryKey} onChange={e => updateColumn(tableId, col.id, { primaryKey: e.target.checked })} /> PK</label>
            <label><input type="checkbox" checked={!col.nullable} onChange={e => updateColumn(tableId, col.id, { nullable: !e.target.checked })} /> NOT NULL</label>
            <label><input type="checkbox" checked={col.unique} onChange={e => updateColumn(tableId, col.id, { unique: e.target.checked })} /> Unique</label>
            <label><input type="checkbox" checked={col.autoIncrement} onChange={e => updateColumn(tableId, col.id, { autoIncrement: e.target.checked })} /> AI</label>
            <input
              className="col-default-input"
              value={col.defaultValue}
              onChange={e => updateColumn(tableId, col.id, { defaultValue: e.target.value })}
              placeholder="Default"
            />
            <input
              className="col-comment-input"
              value={col.comment}
              onChange={e => updateColumn(tableId, col.id, { comment: e.target.value })}
              placeholder="Comment"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function KeysTab({ table, tableId, addKey, updateKey, removeKey }) {
  const keyTypeOptions = [
    { value: 'PRIMARY', label: 'PRIMARY' },
    { value: 'UNIQUE', label: 'UNIQUE' },
    { value: 'INDEX', label: 'INDEX' },
    { value: 'FULLTEXT', label: 'FULLTEXT' },
  ];

  return (
    <div className="keys-tab">
      <button className="btn-add" onClick={() => addKey(tableId, { name: '', type: 'INDEX', columns: [] })}>
        + Add Key
      </button>
      {table.keys.map(k => (
        <div key={k.id} className="key-editor">
          <div className="key-editor-row">
            <SearchSelect
              className="ss-key-type"
              value={k.type}
              onChange={val => updateKey(tableId, k.id, { type: val })}
              options={keyTypeOptions}
              placeholder="Type"
            />
            <input
              value={k.name}
              onChange={e => updateKey(tableId, k.id, { name: e.target.value })}
              placeholder="Key name"
            />
            <button className="btn-delete-sm" onClick={() => removeKey(tableId, k.id)}>×</button>
          </div>
          <div className="key-columns">
            {table.columns.map(col => (
              <label key={col.id}>
                <input
                  type="checkbox"
                  checked={k.columns.includes(col.name)}
                  onChange={e => {
                    const cols = e.target.checked
                      ? [...k.columns, col.name]
                      : k.columns.filter(c => c !== col.name);
                    updateKey(tableId, k.id, { columns: cols });
                  }}
                />
                {col.name}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RelationsTab({ table, tableId, project, addRelation, removeRelation }) {
  const [src, setSrc] = useState('');
  const [tgtTable, setTgtTable] = useState('');
  const [tgtCol, setTgtCol] = useState('');

  const otherTables = project.tables.filter(t => t.id !== tableId);
  const selectedTarget = project.tables.find(t => t.id === tgtTable);

  const srcOptions = table.columns.map(c => ({ value: c.id, label: c.name }));
  const tgtTableOptions = otherTables.map(t => ({ value: t.id, label: t.name }));
  const tgtColOptions = (selectedTarget?.columns || []).map(c => ({ value: c.id, label: c.name }));

  const handleAdd = () => {
    if (src && tgtTable && tgtCol) {
      addRelation(tableId, src, tgtTable, tgtCol);
      setSrc(''); setTgtTable(''); setTgtCol('');
    }
  };

  const tableRelations = project.relations.filter(r => r.sourceTableId === tableId || r.targetTableId === tableId);

  return (
    <div className="relations-tab">
      <div className="relation-form">
        <SearchSelect
          className="ss-rel"
          value={src}
          onChange={setSrc}
          options={srcOptions}
          placeholder="Source column..."
        />
        <span>→</span>
        <SearchSelect
          className="ss-rel"
          value={tgtTable}
          onChange={val => { setTgtTable(val); setTgtCol(''); }}
          options={tgtTableOptions}
          placeholder="Target table..."
        />
        <SearchSelect
          className="ss-rel"
          value={tgtCol}
          onChange={setTgtCol}
          options={tgtColOptions}
          placeholder="Target column..."
        />
        <button onClick={handleAdd} disabled={!src || !tgtTable || !tgtCol}>+ Add</button>
      </div>

      {tableRelations.map(r => {
        const st = project.tables.find(t => t.id === r.sourceTableId);
        const tt = project.tables.find(t => t.id === r.targetTableId);
        const sc = st?.columns.find(c => c.id === r.sourceColumnId);
        const tc = tt?.columns.find(c => c.id === r.targetColumnId);
        return (
          <div key={r.id} className="relation-item">
            <span>{st?.name}.{sc?.name} → {tt?.name}.{tc?.name}</span>
            <button className="btn-delete-sm" onClick={() => removeRelation(r.id)}>×</button>
          </div>
        );
      })}
    </div>
  );
}

import { useRef, useCallback, useEffect, useState } from 'react';
import { DATABASE_TYPES } from '../data/datatypes';

export default function TableCard({ table, dbType, onEdit, onMove, connectMode, onColumnClick, zoom }) {
  const ref = useRef(null);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  const handleMouseDown = (e) => {
    if (e.target.closest('.col-row')) return;
    e.stopPropagation();
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, tx: table.x, ty: table.y };
  };

  const handleMouseMove = useCallback((e) => {
    if (!dragging) return;
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;
    onMove(
      Math.max(0, Math.round(dragStart.current.tx + dx)),
      Math.max(0, Math.round(dragStart.current.ty + dy))
    );
  }, [dragging, zoom, onMove]);

  const handleMouseUp = useCallback(() => setDragging(false), []);

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, handleMouseMove, handleMouseUp]);

  const allTypes = DATABASE_TYPES[dbType]?.groups.flatMap(g => g.types) || [];
  const getColor = (typeSql) => {
    for (const g of DATABASE_TYPES[dbType]?.groups || []) {
      if (g.types.some(t => t.sql === typeSql)) return g.color;
    }
    return '#f5f5f5';
  };

  return (
    <div
      ref={ref}
      className={`table-card ${dragging ? 'dragging' : ''}`}
      style={{ left: table.x, top: table.y }}
      data-tid={table.id}
      onMouseDown={handleMouseDown}
    >
      <div className="table-header" onDoubleClick={onEdit}>
        <span className="table-name">{table.name}</span>
        <button className="btn-edit-sm" onClick={onEdit} title="Edit table">✎</button>
      </div>
      <div className="table-body">
        {table.columns.length === 0 && (
          <div className="empty-hint" onClick={onEdit}>Click ✎ to add columns</div>
        )}
        {table.columns.map(col => (
          <div
            key={col.id}
            className={`col-row ${connectMode ? 'connectable' : ''} ${col.primaryKey ? 'pk' : ''}`}
            style={{ borderLeftColor: getColor(col.type) }}
            onClick={() => connectMode && onColumnClick(col.id)}
            data-column-id={col.id}
            data-table-id={table.id}
          >
            <span className="col-icons">
              {col.primaryKey && <span title="Primary Key">🔑</span>}
              {col.unique && !col.primaryKey && <span title="Unique">◆</span>}
              {col.autoIncrement && <span title="Auto Increment">⟳</span>}
            </span>
            <span className="col-name">{col.name}</span>
            <span className="col-type">{col.type}{col.size ? `(${col.size})` : ''}</span>
            {!col.nullable && <span className="col-nn" title="NOT NULL">NN</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

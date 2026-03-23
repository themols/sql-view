import { useEffect, useState, useCallback, useRef } from 'react';

const COLORS = ['#F44336', '#E91E63', '#9C27B0', '#3F51B5', '#2196F3', '#009688', '#4CAF50', '#FF5722', '#795548', '#607D8B'];
const ROW_HEIGHT = 26;
const HEADER_HEIGHT = 36;
const BODY_PAD = 4;
const SPACING = 20;

export default function RelationLines({ project }) {
  const [lines, setLines] = useState([]);
  const widthCache = useRef({});

  const measureWidth = useCallback((tableId) => {
    const el = document.querySelector(`.table-card[data-tid="${tableId}"]`);
    if (el) {
      widthCache.current[tableId] = el.offsetWidth;
    }
    return widthCache.current[tableId] || 200;
  }, []);

  const computeLines = useCallback(() => {
    const newLines = [];

    for (let i = 0; i < project.relations.length; i++) {
      const r = project.relations[i];
      const srcTable = project.tables.find(t => t.id === r.sourceTableId);
      const tgtTable = project.tables.find(t => t.id === r.targetTableId);
      if (!srcTable || !tgtTable) continue;

      const srcColIdx = srcTable.columns.findIndex(c => c.id === r.sourceColumnId);
      const tgtColIdx = tgtTable.columns.findIndex(c => c.id === r.targetColumnId);
      if (srcColIdx === -1 || tgtColIdx === -1) continue;

      const srcW = measureWidth(srcTable.id);
      const tgtW = measureWidth(tgtTable.id);

      const srcLeft = srcTable.x;
      const srcRight = srcTable.x + srcW;
      const srcY = srcTable.y + HEADER_HEIGHT + BODY_PAD + srcColIdx * ROW_HEIGHT + ROW_HEIGHT / 2;

      const tgtLeft = tgtTable.x;
      const tgtRight = tgtTable.x + tgtW;
      const tgtY = tgtTable.y + HEADER_HEIGHT + BODY_PAD + tgtColIdx * ROW_HEIGHT + ROW_HEIGHT / 2;

      let x1, y1 = srcY, x2, y2 = tgtY;

      if (srcRight + SPACING <= tgtLeft) {
        x1 = srcRight;
        x2 = tgtLeft;
      } else if (tgtRight + SPACING <= srcLeft) {
        x1 = srcLeft;
        x2 = tgtRight;
      } else {
        const useLeft = Math.abs(srcLeft - tgtLeft) < Math.abs(srcRight - tgtRight);
        if (useLeft) {
          const edge = Math.min(srcLeft, tgtLeft) - SPACING;
          x1 = srcLeft;
          x2 = tgtLeft;
          newLines.push({
            x1, y1, x2, y2, color: COLORS[i % COLORS.length], id: r.id,
            side: true, edgeX: edge,
          });
          continue;
        } else {
          const edge = Math.max(srcRight, tgtRight) + SPACING;
          x1 = srcRight;
          x2 = tgtRight;
          newLines.push({
            x1, y1, x2, y2, color: COLORS[i % COLORS.length], id: r.id,
            side: true, edgeX: edge,
          });
          continue;
        }
      }

      newLines.push({ x1, y1, x2, y2, color: COLORS[i % COLORS.length], id: r.id, side: false });
    }
    setLines(newLines);
  }, [project, measureWidth]);

  useEffect(() => {
    computeLines();
    const raf = requestAnimationFrame(computeLines);
    const interval = setInterval(computeLines, 200);
    return () => { cancelAnimationFrame(raf); clearInterval(interval); };
  }, [computeLines]);

  if (!lines.length) return null;

  return (
    <svg
      className="relation-svg"
      style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none', overflow: 'visible',
      }}
    >
      <defs>
        {lines.map(l => (
          <marker
            key={`arrow-${l.id}`}
            id={`arrow-${l.id}`}
            viewBox="0 0 10 10"
            refX="9" refY="5"
            markerWidth="8" markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={l.color} />
          </marker>
        ))}
      </defs>
      {lines.map(l => {
        let d;
        if (l.side) {
          const ex = l.edgeX;
          d = `M ${l.x1} ${l.y1} C ${ex} ${l.y1}, ${ex} ${l.y2}, ${l.x2} ${l.y2}`;
        } else {
          const mx = (l.x1 + l.x2) / 2;
          d = `M ${l.x1} ${l.y1} C ${mx} ${l.y1}, ${mx} ${l.y2}, ${l.x2} ${l.y2}`;
        }
        return (
          <path
            key={l.id}
            d={d}
            stroke={l.color}
            strokeWidth={2}
            fill="none"
            markerEnd={`url(#arrow-${l.id})`}
          />
        );
      })}
    </svg>
  );
}

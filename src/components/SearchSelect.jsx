import { useState, useRef, useEffect } from 'react';

export default function SearchSelect({ value, onChange, options, placeholder = 'Select...', className = '', grouped = false }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  const lowerSearch = search.toLowerCase();

  let displayLabel = placeholder;
  if (grouped) {
    for (const g of options) {
      const found = g.items.find(i => i.value === value);
      if (found) { displayLabel = found.label; break; }
    }
  } else {
    const found = options.find(o => o.value === value);
    if (found) displayLabel = found.label;
  }

  const filteredOptions = grouped
    ? options.map(g => ({
        ...g,
        items: g.items.filter(i => i.label.toLowerCase().includes(lowerSearch)),
      })).filter(g => g.items.length > 0)
    : options.filter(o => o.label.toLowerCase().includes(lowerSearch));

  const handleSelect = (val) => {
    onChange(val);
    setOpen(false);
    setSearch('');
  };

  const hasResults = grouped ? filteredOptions.length > 0 : filteredOptions.length > 0;

  return (
    <div className={`search-select ${className}`} ref={ref}>
      <div
        className={`ss-trigger ${open ? 'open' : ''} ${!value ? 'ss-placeholder' : ''}`}
        onClick={() => setOpen(!open)}
      >
        <span className="ss-label">{displayLabel}</span>
        <span className="ss-arrow">{open ? '▴' : '▾'}</span>
      </div>
      {open && (
        <div className="ss-dropdown">
          <input
            ref={inputRef}
            className="ss-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter..."
            onClick={e => e.stopPropagation()}
          />
          <div className="ss-list">
            {!hasResults && <div className="ss-empty">No results</div>}
            {grouped
              ? filteredOptions.map(g => (
                  <div key={g.label} className="ss-group">
                    <div className="ss-group-label" style={g.color ? { borderLeftColor: g.color } : undefined}>
                      {g.label}
                    </div>
                    {g.items.map(i => (
                      <div
                        key={i.value}
                        className={`ss-item ${i.value === value ? 'selected' : ''}`}
                        style={g.color ? { borderLeftColor: g.color } : undefined}
                        onClick={() => handleSelect(i.value)}
                      >
                        {i.label}
                      </div>
                    ))}
                  </div>
                ))
              : filteredOptions.map(o => (
                  <div
                    key={o.value}
                    className={`ss-item ${o.value === value ? 'selected' : ''}`}
                    onClick={() => handleSelect(o.value)}
                  >
                    {o.label}
                  </div>
                ))
            }
          </div>
        </div>
      )}
    </div>
  );
}

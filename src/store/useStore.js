import { create } from 'zustand';
import { v4 as uuid } from 'uuid';
import { saveAs } from 'file-saver';

const STATIC_BASE = import.meta.env.BASE_URL + 'static/';

const useStore = create((set, get) => ({
  projects: [],
  activeProjectId: null,
  tableData: {},
  staticIndex: [],

  initStaticIndex: async () => {
    try {
      const r = await fetch(STATIC_BASE + 'index.json', { cache: 'no-store' });
      if (r.ok) set({ staticIndex: await r.json() });
    } catch {}
  },

  createProject: (name, dbType) => {
    const project = { id: uuid(), name, dbType, tables: [], relations: [] };
    set(s => ({ projects: [...s.projects, project], activeProjectId: project.id }));
  },

  setActiveProject: (id) => set({ activeProjectId: id }),

  deleteProject: (id) => set(s => {
    const td = { ...s.tableData };
    delete td[id];
    return {
      projects: s.projects.filter(p => p.id !== id),
      activeProjectId: s.activeProjectId === id ? null : s.activeProjectId,
      tableData: td,
    };
  }),

  _updateProject: (fn) => set(s => {
    const idx = s.projects.findIndex(p => p.id === s.activeProjectId);
    if (idx === -1) return s;
    const projects = [...s.projects];
    projects[idx] = { ...projects[idx], ...fn(projects[idx]) };
    return { projects };
  }),

  addTable: (name, x = 50, y = 50) => {
    const id = uuid();
    get()._updateProject(p => ({ tables: [...p.tables, { id, name, x, y, columns: [], keys: [], comment: '' }] }));
    return id;
  },

  updateTable: (tableId, data) => get()._updateProject(p => ({
    tables: p.tables.map(t => t.id === tableId ? { ...t, ...data } : t),
  })),

  removeTable: (tableId) => {
    get()._updateProject(p => ({
      tables: p.tables.filter(t => t.id !== tableId),
      relations: p.relations.filter(r => r.sourceTableId !== tableId && r.targetTableId !== tableId),
    }));
    set(s => {
      const pid = s.activeProjectId;
      const pd = { ...(s.tableData[pid] || {}) };
      delete pd[tableId];
      return { tableData: { ...s.tableData, [pid]: pd } };
    });
  },

  moveTable: (tableId, x, y) => get()._updateProject(p => ({
    tables: p.tables.map(t => t.id === tableId ? { ...t, x, y } : t),
  })),

  addColumn: (tableId, column) => {
    const col = { id: uuid(), name: 'new_column', type: '', size: '', nullable: true, autoIncrement: false, defaultValue: '', primaryKey: false, unique: false, comment: '', ...column };
    get()._updateProject(p => ({
      tables: p.tables.map(t => t.id === tableId ? { ...t, columns: [...t.columns, col] } : t),
    }));
    return col.id;
  },

  updateColumn: (tableId, columnId, data) => get()._updateProject(p => ({
    tables: p.tables.map(t => t.id === tableId
      ? { ...t, columns: t.columns.map(c => c.id === columnId ? { ...c, ...data } : c) }
      : t),
  })),

  removeColumn: (tableId, columnId) => get()._updateProject(p => ({
    tables: p.tables.map(t => t.id === tableId
      ? { ...t, columns: t.columns.filter(c => c.id !== columnId) }
      : t),
    relations: p.relations.filter(r => r.sourceColumnId !== columnId && r.targetColumnId !== columnId),
  })),

  moveColumn: (tableId, fromIdx, toIdx) => get()._updateProject(p => ({
    tables: p.tables.map(t => {
      if (t.id !== tableId) return t;
      const cols = [...t.columns];
      const [moved] = cols.splice(fromIdx, 1);
      cols.splice(toIdx, 0, moved);
      return { ...t, columns: cols };
    }),
  })),

  addRelation: (sourceTableId, sourceColumnId, targetTableId, targetColumnId) => {
    const id = uuid();
    get()._updateProject(p => ({
      relations: [...p.relations, { id, sourceTableId, sourceColumnId, targetTableId, targetColumnId }],
    }));
    return id;
  },

  removeRelation: (relationId) => get()._updateProject(p => ({
    relations: p.relations.filter(r => r.id !== relationId),
  })),

  addKey: (tableId, key) => {
    const k = { id: uuid(), name: '', type: 'INDEX', columns: [], ...key };
    get()._updateProject(p => ({
      tables: p.tables.map(t => t.id === tableId ? { ...t, keys: [...t.keys, k] } : t),
    }));
    return k.id;
  },

  updateKey: (tableId, keyId, data) => get()._updateProject(p => ({
    tables: p.tables.map(t => t.id === tableId
      ? { ...t, keys: t.keys.map(k => k.id === keyId ? { ...k, ...data } : k) }
      : t),
  })),

  removeKey: (tableId, keyId) => get()._updateProject(p => ({
    tables: p.tables.map(t => t.id === tableId
      ? { ...t, keys: t.keys.filter(k => k.id !== keyId) }
      : t),
  })),

  loadProject: (projectData) => {
    const importedData = projectData.tableData || {};
    delete projectData.tableData;
    set(s => {
      const existing = s.projects.findIndex(p => p.id === projectData.id);
      const newTd = { ...s.tableData, [projectData.id]: { ...(s.tableData[projectData.id] || {}), ...importedData } };
      if (existing >= 0) {
        const projects = [...s.projects];
        projects[existing] = projectData;
        return { projects, activeProjectId: projectData.id, tableData: newTd };
      }
      return { projects: [...s.projects, projectData], activeProjectId: projectData.id, tableData: newTd };
    });
  },

  // --- Table Data (rows) ---
  getTableRows: (tableId) => {
    const s = get();
    return s.tableData[s.activeProjectId]?.[tableId] || [];
  },

  setTableRows: (tableId, rows) => set(s => {
    const pid = s.activeProjectId;
    return { tableData: { ...s.tableData, [pid]: { ...(s.tableData[pid] || {}), [tableId]: rows } } };
  }),

  addTableRow: (tableId, row) => set(s => {
    const pid = s.activeProjectId;
    const existing = s.tableData[pid]?.[tableId] || [];
    return { tableData: { ...s.tableData, [pid]: { ...(s.tableData[pid] || {}), [tableId]: [...existing, row] } } };
  }),

  updateTableRow: (tableId, rowIdx, row) => set(s => {
    const pid = s.activeProjectId;
    const rows = [...(s.tableData[pid]?.[tableId] || [])];
    rows[rowIdx] = row;
    return { tableData: { ...s.tableData, [pid]: { ...(s.tableData[pid] || {}), [tableId]: rows } } };
  }),

  deleteTableRow: (tableId, rowIdx) => set(s => {
    const pid = s.activeProjectId;
    const rows = [...(s.tableData[pid]?.[tableId] || [])];
    rows.splice(rowIdx, 1);
    return { tableData: { ...s.tableData, [pid]: { ...(s.tableData[pid] || {}), [tableId]: rows } } };
  }),

  // --- Static persistence (file-based) ---
  saveStatic: () => {
    const s = get();
    const p = s.projects.find(pr => pr.id === s.activeProjectId);
    if (!p) return false;
    try {
      const payload = { ...p, tableData: s.tableData[p.id] || {} };
      const slug = p.name.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
      const filename = `${slug}_${p.id.slice(0, 8)}.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      saveAs(blob, filename);
      return true;
    } catch (e) {
      console.error('saveStatic failed:', e);
      return false;
    }
  },

  loadStatic: async (id) => {
    try {
      const r = await fetch(STATIC_BASE + id, { cache: 'no-store' });
      if (!r.ok) return;
      const data = await r.json();
      const td = data.tableData || {};
      delete data.tableData;
      set(s => ({
        projects: s.projects.some(p => p.id === data.id)
          ? s.projects.map(p => p.id === data.id ? data : p)
          : [...s.projects, data],
        activeProjectId: data.id,
        tableData: { ...s.tableData, [data.id]: td },
      }));
    } catch (e) {
      console.error('loadStatic failed:', e);
    }
  },

  loadStaticFile: (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          const td = data.tableData || {};
          delete data.tableData;
          set(s => ({
            projects: s.projects.some(p => p.id === data.id)
              ? s.projects.map(p => p.id === data.id ? data : p)
              : [...s.projects, data],
            activeProjectId: data.id,
            tableData: { ...s.tableData, [data.id]: td },
          }));
          resolve(true);
        } catch { resolve(false); }
      };
      reader.readAsText(file);
    });
  },
}));

export default useStore;

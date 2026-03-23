export const projectToXML = (project) => {
  let xml = '<?xml version="1.0" encoding="utf-8"?>\n';
  xml += '<sql-designer>\n';
  xml += `<project name="${esc(project.name)}" db="${project.dbType}" id="${project.id}">\n`;

  for (const t of project.tables) {
    xml += `  <table name="${esc(t.name)}" x="${t.x}" y="${t.y}"${t.comment ? ` comment="${esc(t.comment)}"` : ''}>\n`;
    for (const c of t.columns) {
      xml += `    <column name="${esc(c.name)}" type="${esc(c.type)}" size="${esc(c.size)}" nullable="${c.nullable}" autoincrement="${c.autoIncrement}" primarykey="${c.primaryKey}" unique="${c.unique}" default="${esc(c.defaultValue)}" comment="${esc(c.comment)}" id="${c.id}" />\n`;
    }
    for (const k of t.keys) {
      xml += `    <key name="${esc(k.name)}" type="${k.type}">\n`;
      for (const col of k.columns) xml += `      <part>${esc(col)}</part>\n`;
      xml += `    </key>\n`;
    }
    xml += `  </table>\n`;
  }

  for (const r of project.relations) {
    xml += `  <relation id="${r.id}" sourceTable="${r.sourceTableId}" sourceColumn="${r.sourceColumnId}" targetTable="${r.targetTableId}" targetColumn="${r.targetColumnId}" />\n`;
  }

  xml += '</project>\n</sql-designer>\n';
  return xml;
};

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s) => String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export const xmlToProject = (xmlStr) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlStr, 'text/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error('Invalid XML: ' + err.textContent);

  const projNode = doc.querySelector('project');
  if (!projNode) throw new Error('No <project> element found');

  const project = {
    id: projNode.getAttribute('id') || crypto.randomUUID(),
    name: unesc(projNode.getAttribute('name') || 'Imported'),
    dbType: projNode.getAttribute('db') || 'mysql',
    tables: [],
    relations: [],
  };

  for (const tNode of projNode.querySelectorAll('table')) {
    const table = {
      id: crypto.randomUUID(),
      name: unesc(tNode.getAttribute('name')),
      x: parseInt(tNode.getAttribute('x')) || 50,
      y: parseInt(tNode.getAttribute('y')) || 50,
      comment: unesc(tNode.getAttribute('comment') || ''),
      columns: [],
      keys: [],
    };

    for (const cNode of tNode.querySelectorAll('column')) {
      table.columns.push({
        id: cNode.getAttribute('id') || crypto.randomUUID(),
        name: unesc(cNode.getAttribute('name')),
        type: unesc(cNode.getAttribute('type')),
        size: unesc(cNode.getAttribute('size')),
        nullable: cNode.getAttribute('nullable') === 'true',
        autoIncrement: cNode.getAttribute('autoincrement') === 'true',
        primaryKey: cNode.getAttribute('primarykey') === 'true',
        unique: cNode.getAttribute('unique') === 'true',
        defaultValue: unesc(cNode.getAttribute('default')),
        comment: unesc(cNode.getAttribute('comment')),
      });
    }

    for (const kNode of tNode.querySelectorAll('key')) {
      table.keys.push({
        id: crypto.randomUUID(),
        name: unesc(kNode.getAttribute('name')),
        type: kNode.getAttribute('type'),
        columns: [...kNode.querySelectorAll('part')].map(p => p.textContent),
      });
    }

    project.tables.push(table);
  }

  for (const rNode of projNode.querySelectorAll('relation')) {
    project.relations.push({
      id: rNode.getAttribute('id') || crypto.randomUUID(),
      sourceTableId: rNode.getAttribute('sourceTable'),
      sourceColumnId: rNode.getAttribute('sourceColumn'),
      targetTableId: rNode.getAttribute('targetTable'),
      targetColumnId: rNode.getAttribute('targetColumn'),
    });
  }

  return project;
};

// --- Robust SQL parser ---

const extractName = (raw) => {
  const m = raw.match(/[`"\[]([^\]`"]+)[`"\]]/) || raw.match(/(\S+)/);
  return m ? m[1] : raw.trim();
};

const splitColumns = (body) => {
  const lines = [];
  let depth = 0, current = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      lines.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
};

const extractDefault = (rest) => {
  const m = rest.match(/DEFAULT\s+(.+)/i);
  if (!m) return '';
  let val = m[1].trim();
  // handle function calls like current_timestamp()
  if (/^\w+\s*\(/.test(val)) {
    const fn = val.match(/^(\w+\s*\([^)]*\))/);
    return fn ? fn[1] : val.split(/\s/)[0];
  }
  // handle quoted strings
  if (val.startsWith("'")) {
    const end = val.indexOf("'", 1);
    return end > 0 ? val.substring(0, end + 1) : val;
  }
  // simple value (NULL, number, etc)
  return val.split(/[\s,]/)[0];
};

const parseColumnLine = (line) => {
  // extract name (supports backticks, brackets, double quotes, or bare)
  const nameMatch = line.match(/^[`"\[]([^\]`"]+)[`"\]]\s+(.+)$/s)
    || line.match(/^(\w+)\s+(.+)$/s);
  if (!nameMatch) return null;

  const name = nameMatch[1];
  let rest = nameMatch[2].trim();

  // skip constraint lines
  if (/^(PRIMARY|UNIQUE|KEY|INDEX|CONSTRAINT|FOREIGN|CHECK)\b/i.test(name)) return null;

  // extract type: may be multi-word like "double precision", "timestamp with time zone"
  // type is everything up to first ( or known keyword
  let type = '', size = '';
  const typeNoSize = rest.match(/^([a-z][a-z0-9_ ]*?)(\s+(?:NOT|NULL|DEFAULT|AUTO_INCREMENT|PRIMARY|UNIQUE|COMMENT|CHECK|REFERENCES|COLLATE|CHARACTER|ON|GENERATED).*)$/is);
  const typeWithSize = rest.match(/^([a-z][a-z0-9_ ]*?)\s*\(([^)]*)\)\s*(.*)/is);
  const typeOnly = rest.match(/^([a-z][a-z0-9_ ]*)$/is);

  if (typeNoSize && (!typeWithSize || typeNoSize[1].trim().length <= typeWithSize[1].trim().length)) {
    type = typeNoSize[1].trim().toUpperCase();
    rest = typeNoSize[2].trim();
  } else if (typeWithSize) {
    type = typeWithSize[1].trim().toUpperCase();
    size = typeWithSize[2].trim();
    rest = typeWithSize[3].trim();
  } else if (typeNoSize) {
    type = typeNoSize[1].trim().toUpperCase();
    rest = typeNoSize[2].trim();
  } else if (typeOnly) {
    type = typeOnly[1].trim().toUpperCase();
    rest = '';
  } else {
    // fallback: first word
    const fw = rest.match(/^(\S+)\s*(.*)/s);
    if (fw) { type = fw[1].toUpperCase(); rest = fw[2] || ''; }
  }

  return {
    id: crypto.randomUUID(),
    name,
    type,
    size,
    nullable: !/NOT\s+NULL/i.test(rest),
    autoIncrement: /AUTO_INCREMENT|AUTOINCREMENT|IDENTITY/i.test(rest) || /^(BIG)?SERIAL$/i.test(type),
    primaryKey: /PRIMARY\s+KEY/i.test(rest),
    unique: /\bUNIQUE\b/i.test(rest),
    defaultValue: extractDefault(rest),
    comment: '',
  };
};

const extractCreateTables = (sql) => {
  const results = [];
  const headerRe = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([`"\[][^\]`"]+[`"\]]|\S+)\s*\(/gi;
  let m;
  while ((m = headerRe.exec(sql)) !== null) {
    const nameRaw = m[1];
    const bodyStart = m.index + m[0].length;
    let depth = 1, i = bodyStart;
    while (i < sql.length && depth > 0) {
      if (sql[i] === '(') depth++;
      else if (sql[i] === ')') depth--;
      if (depth > 0) i++;
    }
    if (depth === 0) {
      results.push({ name: extractName(nameRaw), body: sql.substring(bodyStart, i) });
    }
  }
  return results;
};

export const parseSQLToProject = (sqlStr, dbType = 'mysql') => {
  const project = {
    id: crypto.randomUUID(),
    name: 'Imported SQL',
    dbType,
    tables: [],
    relations: [],
  };

  const createTables = extractCreateTables(sqlStr);
  let match;

  for (const { name: tableName, body } of createTables) {
    const table = {
      id: crypto.randomUUID(),
      name: tableName,
      x: 50 + project.tables.length * 320,
      y: 50 + (project.tables.length % 4) * 220,
      comment: '',
      columns: [],
      keys: [],
    };

    const lines = splitColumns(body);
    for (const line of lines) {
      // PRIMARY KEY
      const pkMatch = line.match(/^\s*PRIMARY\s+KEY\s*\(([^)]+)\)/i);
      if (pkMatch) {
        const cols = pkMatch[1].split(',').map(c => extractName(c));
        table.keys.push({ id: crypto.randomUUID(), name: `PK_${tableName}`, type: 'PRIMARY', columns: cols });
        continue;
      }
      // UNIQUE KEY / INDEX
      const ukMatch = line.match(/^\s*(?:UNIQUE\s+(?:KEY|INDEX)|CONSTRAINT\s+\S+\s+UNIQUE)\s*(?:[`"\[]\S+[`"\]]\s*)?\(([^)]+)\)/i);
      if (ukMatch) {
        const cols = ukMatch[1].split(',').map(c => extractName(c));
        table.keys.push({ id: crypto.randomUUID(), name: `UK_${tableName}`, type: 'UNIQUE', columns: cols });
        continue;
      }
      // KEY / INDEX (skip)
      if (/^\s*(?:KEY|INDEX|FULLTEXT|SPATIAL)\s+/i.test(line)) continue;
      // CONSTRAINT ... FOREIGN KEY (skip for now, handled by ALTER TABLE below)
      if (/^\s*(?:CONSTRAINT|FOREIGN)\s+/i.test(line)) continue;

      const col = parseColumnLine(line);
      if (col) table.columns.push(col);
    }
    project.tables.push(table);
  }

  // Foreign keys from ALTER TABLE
  const fkRegex = /ALTER\s+TABLE\s+([`"\[][^\]`"]+[`"\]]|\S+)\s+ADD\s+(?:CONSTRAINT\s+\S+\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([`"\[][^\]`"]+[`"\]]|\S+)\s*\(([^)]+)\)/gi;
  while ((match = fkRegex.exec(sqlStr)) !== null) {
    const srcTable = extractName(match[1]);
    const srcCol = extractName(match[2]);
    const tgtTable = extractName(match[3]);
    const tgtCol = extractName(match[4]);
    const st = project.tables.find(t => t.name === srcTable);
    const tt = project.tables.find(t => t.name === tgtTable);
    const sc = st?.columns.find(c => c.name === srcCol);
    const tc = tt?.columns.find(c => c.name === tgtCol);
    if (st && tt && sc && tc) {
      project.relations.push({
        id: crypto.randomUUID(),
        sourceTableId: st.id, sourceColumnId: sc.id,
        targetTableId: tt.id, targetColumnId: tc.id,
      });
    }
  }

  // Parse INSERT statements
  const tableData = {};
  const insertRe = /INSERT\s+INTO\s+([`"\[][^\]`"]+[`"\]]|\S+)\s*(?:\(([^)]+)\))?\s*VALUES\s*([\s\S]*?)\s*;/gi;
  while ((match = insertRe.exec(sqlStr)) !== null) {
    const tblName = extractName(match[1]);
    const colsPart = match[2];
    const valuesPart = match[3];
    const tbl = project.tables.find(t => t.name === tblName);
    if (!tbl) continue;
    const cols = colsPart
      ? colsPart.split(',').map(c => extractName(c.trim()))
      : tbl.columns.map(c => c.name);
    if (!tableData[tbl.id]) tableData[tbl.id] = [];
    const rowsRe = /\(([^)]*(?:'[^']*'[^)]*)*)\)/g;
    let rm;
    while ((rm = rowsRe.exec(valuesPart)) !== null) {
      const vals = splitInsertValues(rm[1]);
      const row = {};
      cols.forEach((c, i) => { row[c] = vals[i] !== undefined ? vals[i] : ''; });
      tableData[tbl.id].push(row);
    }
  }
  project.tableData = tableData;

  return project;
};

const splitInsertValues = (str) => {
  const vals = [];
  let current = '', inQ = false, qCh = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inQ) {
      if (ch === qCh && str[i + 1] === qCh) { current += ch; i++; }
      else if (ch === qCh) { inQ = false; }
      else { current += ch; }
    } else {
      if (ch === ',') { vals.push(current.trim()); current = ''; }
      else if (ch === "'" || ch === '"') { inQ = true; qCh = ch; }
      else { current += ch; }
    }
  }
  vals.push(current.trim());
  return vals;
};

// --- Generic XML parser ---
// Converts any XML into tables: repeated sibling elements become rows,
// attributes and child text nodes become columns.

export const parseGenericXML = (xmlStr) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlStr, 'text/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error('Invalid XML: ' + err.textContent);

  const project = {
    id: crypto.randomUUID(),
    name: 'Imported XML',
    dbType: 'mysql',
    tables: [],
    relations: [],
    tableData: {},
  };

  // Group elements by tag name at each level
  const collectGroups = (parent) => {
    const groups = {};
    for (const child of parent.children) {
      const tag = child.tagName;
      if (!groups[tag]) groups[tag] = [];
      groups[tag].push(child);
    }
    return groups;
  };

  const processGroup = (tagName, elements) => {
    // Collect all possible column names from attributes + direct child text elements
    const colSet = new Set();
    const rowsRaw = [];

    for (const el of elements) {
      const row = {};
      // Attributes
      for (const attr of el.attributes) {
        colSet.add(attr.name);
        row[attr.name] = attr.value;
      }
      // Child elements with text content (leaf nodes)
      for (const child of el.children) {
        const tag = child.tagName;
        if (child.children.length === 0) {
          colSet.add(tag);
          row[tag] = child.textContent.trim();
        }
      }
      // If no attributes and no child elements, use text content
      if (colSet.size === 0 && el.textContent.trim()) {
        colSet.add('value');
        row['value'] = el.textContent.trim();
      }
      rowsRaw.push(row);
    }

    if (colSet.size === 0) return;

    const colNames = [...colSet];
    const table = {
      id: crypto.randomUUID(),
      name: tagName,
      x: 50 + project.tables.length * 320,
      y: 50 + (project.tables.length % 4) * 220,
      comment: '',
      columns: colNames.map(name => ({
        id: crypto.randomUUID(),
        name,
        type: 'VARCHAR',
        size: '255',
        nullable: true,
        autoIncrement: false,
        primaryKey: false,
        unique: false,
        defaultValue: '',
        comment: '',
      })),
      keys: [],
    };

    project.tables.push(table);
    project.tableData[table.id] = rowsRaw.map(raw => {
      const row = {};
      colNames.forEach(c => { row[c] = raw[c] ?? ''; });
      return row;
    });

    // Recurse into child groups that have nested structure
    for (const el of elements) {
      const childGroups = collectGroups(el);
      for (const [childTag, childEls] of Object.entries(childGroups)) {
        // Only process if children have their own structure (not leaf text)
        if (childEls.some(c => c.children.length > 0 || c.attributes.length > 0)) {
          if (!project.tables.find(t => t.name === childTag)) {
            processGroup(childTag, childEls);
          } else {
            // Merge rows into existing table
            const existing = project.tables.find(t => t.name === childTag);
            if (existing) {
              for (const cel of childEls) {
                const row = {};
                for (const attr of cel.attributes) {
                  row[attr.name] = attr.value;
                  if (!existing.columns.find(c => c.name === attr.name)) {
                    existing.columns.push({ id: crypto.randomUUID(), name: attr.name, type: 'VARCHAR', size: '255', nullable: true, autoIncrement: false, primaryKey: false, unique: false, defaultValue: '', comment: '' });
                  }
                }
                for (const ch of cel.children) {
                  if (ch.children.length === 0) {
                    row[ch.tagName] = ch.textContent.trim();
                    if (!existing.columns.find(c => c.name === ch.tagName)) {
                      existing.columns.push({ id: crypto.randomUUID(), name: ch.tagName, type: 'VARCHAR', size: '255', nullable: true, autoIncrement: false, primaryKey: false, unique: false, defaultValue: '', comment: '' });
                    }
                  }
                }
                existing.columns.forEach(c => { if (!(c.name in row)) row[c.name] = ''; });
                project.tableData[existing.id].push(row);
              }
            }
          }
        }
      }
    }
  };

  // Start from root: find groups of repeated elements
  const root = doc.documentElement;
  const rootGroups = collectGroups(root);

  for (const [tag, elements] of Object.entries(rootGroups)) {
    processGroup(tag, elements);
  }

  // If no groups found (single root with attributes), treat root as single-row table
  if (project.tables.length === 0 && root.attributes.length > 0) {
    processGroup(root.tagName, [root]);
  }

  return project;
};

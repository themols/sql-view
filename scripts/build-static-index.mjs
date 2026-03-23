import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const dir = join(import.meta.dirname, '..', 'dist', 'static');

try {
  const files = readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json');
  const index = files.map(file => {
    try {
      const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
      return { name: data.name || file, dbType: data.dbType || 'mysql', file, tables: data.tables?.length || 0 };
    } catch {
      return { name: file, dbType: 'mysql', file, tables: 0 };
    }
  });
  writeFileSync(join(dir, 'index.json'), JSON.stringify(index, null, 2));
  console.log(`static/index.json: ${index.length} project(s)`);
} catch {
  console.log('No static/ directory or no projects found.');
}

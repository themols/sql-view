# SQL Designer — Changelog & Command Log

> React + Vite rewrite do [wwwsqldesigner](https://github.com/nickykendy/wwwsqldesigner) (Ondrej Zara).
> Referência original em `/var/www/html/sql/sql_old`.

---

## Stack

| Lib | Versão | Uso |
|-----|--------|-----|
| React | 19 | UI |
| Vite | 8 | Build/dev |
| Zustand | 5 | State management |
| file-saver | 2 | Download de arquivos |
| uuid | 13 | IDs únicos |

## Comandos do Projeto

```bash
# Diretório do projeto
cd /var/www/html/sql/sql-designer

# Dev server
npm run dev

# Build produção (inclui gerar static/index.json)
npm run build

# Apenas regenerar índice de projetos estáticos
npm run build:index

# Lint
npm run lint

# Preview build
npm run preview
```

## Arquitetura

```
sql-designer/
├── public/
│   └── static/             # Pasta para projetos estáticos (.json), copiada para dist/
│       └── index.json      # Índice gerado automaticamente pelo build
├── scripts/
│   └── build-static-index.mjs  # Script pós-build: escaneia dist/static/*.json → gera index.json
├── src/
│   ├── components/
│   │   ├── Designer.jsx        # Canvas principal (pan/zoom/drag), toolbar, integra tudo
│   │   ├── ExportModal.jsx     # Export SQL/XML/CSV (download + copy)
│   │   ├── ImportModal.jsx     # Import SQL/XML genérico/XML Designer (multi-file + paste)
│   │   ├── ProjectList.jsx     # Home: criar projeto, listar sessão + static
│   │   ├── RelationLines.jsx   # SVG linhas FK (calculadas via store, não DOM)
│   │   ├── SearchSelect.jsx    # Dropdown filtrável (grouped + flat mode)
│   │   ├── Sidebar.jsx         # Lista tabelas à esquerda, abre TableInspector
│   │   ├── TableCard.jsx       # Card draggable de tabela no canvas
│   │   ├── TableEditor.jsx     # Painel lateral de edição de tabela/colunas
│   │   ├── TableInspector.jsx  # Modal fullscreen: aba Structure + aba Data (filtros + paginação)
│   │   └── ThemeToggle.jsx     # Botão toggle dark/light
│   ├── data/
│   │   └── datatypes.js        # Tipos de 8 DBs com groups, quote, hasLength
│   ├── store/
│   │   ├── useStore.js         # Store principal (projects, tables, columns, keys, relations, tableData, static file-based)
│   │   └── useThemeStore.js    # Tema dark/light (localStorage)
│   ├── utils/
│   │   ├── sqlGenerator.js     # Gera DDL para os 8 bancos
│   │   └── xmlSerializer.js    # Export/import XML Designer, parser SQL, parser XML genérico
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css               # CSS completo com variáveis dark/light
├── vite.config.js              # base: './' para deploy em subdiretório
└── package.json                # scripts: build = vite build + build-static-index
```

## Databases Suportados

MySQL, PostgreSQL, SQL Server, Firebird, MongoDB, SQLite, Oracle, MariaDB

## Persistência

- **Sessão**: Zustand em memória (perde ao fechar aba)
- **Static (file-based)**: Botão 💾 Static baixa `.json` via file-saver. Load via `fetch('./static/*.json')` ou upload de arquivo `.json`
- **Static index**: `public/static/index.json` gerado pelo script `build-static-index.mjs` no build
- **Tema**: localStorage chave `sql-designer-theme`

---

## Histórico de Desenvolvimento

### v0.1 — Projeto Base
- Criação do projeto React + Vite
- Componentes base: ProjectList, Designer, TableCard, TableEditor
- Store Zustand com CRUD de projects/tables/columns/keys/relations
- Datatypes para 8 bancos de dados
- SQL generator para todos os bancos
- XML serializer (export/import)

### v0.2 — Relation Lines Fix
- **Problema**: `getBoundingClientRect()` quebrava com CSS transform (zoom/pan)
- **Solução**: Cálculo de posições via store (`table.x`, `table.y` + offset por índice de coluna)
- Constantes: `ROW_HEIGHT=26`, `HEADER_HEIGHT=36`, `BODY_PAD=4`, `SPACING=20`
- Atributo `data-tid` no TableCard para medir largura
- 3 cenários: tabelas separadas esquerda/direita, ou sobrepostas (curvas laterais)
- Setas coloridas por relação com SVG markers

### v0.3 — Dark/Light Theme
- Toggle ☀️/🌙 no toolbar
- `useThemeStore` com Zustand persistido em localStorage
- Dark como padrão
- CSS usa `data-theme` no `<html>` com custom properties
- Light theme: tons cinza suaves (`--bg: #e8eaed`, `--surface: #f0f1f3`) — sem branco puro

### v0.4 — SearchSelect Component
- Substituiu todos `<select>` nativos por `SearchSelect` customizado
- Modo grouped (tipos de dados com cores por grupo) e flat
- Auto-focus no input de busca, filtro case-insensitive
- Click-outside-to-close, highlight do item selecionado
- Aplicado em: ProjectList, ImportModal, TableEditor

### v0.5 — SQL Import Parser Rewrite
- **`IF NOT EXISTS`** suportado
- Nomes com backtick e chars especiais (`_-2`, `_-3`)
- Parser `extractCreateTables` com contagem de profundidade de parênteses (substitui regex)
- `ENGINE=InnoDB DEFAULT CHARSET=...` após `)` tratado naturalmente
- `DEFAULT current_timestamp()` — extração de chamada de função
- Prioridade de parsing: `typeNoSize` testado antes de `typeWithSize` quando nome do tipo é menor

### v0.6 — Data Management & Static Persistence (localStorage)
- **INSERT Parser**: `splitInsertValues` para valores quoted, armazena em `project.tableData`
- **Store**: `tableData` state aninhado `{projectId: {tableId: [rows]}}`, CRUD rows, static persistence via localStorage
- **Sidebar**: Lista tabelas com filtro, click abre TableInspector
- **TableInspector**: Modal com aba Structure (colunas/keys/relations) e aba Data (grid editável com double-click, add/delete rows)
- **Designer**: Layout flex `designer-body` (Sidebar + canvas), botão 💾 Static com feedback "✓ Saved"
- **ProjectList**: Seção "💾 Static Projects" com load/delete

### v0.6.1 — Fix Static Persistence
- **Bug**: `saveStatic` mostrava "✓ Saved" mesmo quando falhava (sem try/catch)
- **Bug**: `getStaticProjects()` lia direto do localStorage — não era reativo
- **Fix**: `staticIndex` como estado reativo no Zustand store
- **Fix**: `saveStatic` retorna `true/false` com try/catch
- **Removido**: `getStaticProjects()` — substituído por `useStore(s => s.staticIndex)`

### v0.7 — Import Direto & Modal Fullscreen
- **Import direto**: Ao selecionar arquivo, parseia e carrega imediatamente sem exibir conteúdo
- **Import modal fullscreen**: Ocupa tela toda (`modal-full`), fecha apenas no botão X
- **Dois modos de import**: File (click para selecionar) e Paste (textarea manual)
- **Import file zone**: Área visual clicável com ícone 📂

### v0.8 — Data Table: Filtros & Paginação
- **Filtros por coluna**: Input abaixo de cada header, filtro case-insensitive em tempo real
- **Paginação**: 30 registros por página, navegação « ‹ página/total › »
- **Total de registros**: Exibe "X rows" ou "X / Y rows" quando filtrado
- **Botão "✕ Clear filters"**: Aparece quando há filtros ativos
- Ao adicionar row, navega automaticamente para a última página
- **TableInspector fullscreen**: Usa `modal-full` (100vw × 100vh), fecha só no X

### v0.9 — Static Persistence via Arquivos (file-based)
- **Removido localStorage** para projetos estáticos (resolvia QuotaExceededError)
- **saveStatic**: Agora faz download de arquivo `.json` via file-saver (`nome_slug_id.json`)
- **loadStatic**: Faz `fetch('./static/{file}.json')` para carregar projetos do servidor
- **loadStaticFile**: Carrega projeto de arquivo `.json` local via FileReader (botão "📂 Load Static" no ProjectList)
- **initStaticIndex**: Faz `fetch('./static/index.json')` ao iniciar o app
- **Script pós-build**: `scripts/build-static-index.mjs` escaneia `dist/static/*.json` e gera `index.json` automaticamente
- **package.json**: `build` agora roda `vite build && node scripts/build-static-index.mjs`
- **public/static/**: Pasta com `index.json` vazio, copiada para `dist/static/` no build

### v0.10 — Botão Align (Auto-posicionar tabelas)
- **Botão ▤ Align** no toolbar
- Posiciona todas as tabelas lado a lado horizontalmente com 1px de espaçamento
- Lê largura real de cada card via DOM (`offsetWidth` com `data-tid`)
- Reseta pan e zoom após alinhar

### v0.11 — Export CSV & Import Multi-arquivo + XML Genérico
- **Export CSV**: Um arquivo `.csv` separado por tabela (download múltiplo via file-saver)
- **Colunas texto**: Detectadas pelo `quote: "'"` no datatypes. Aspas internas removidas, valor envolvido com `"..."`
- **Colunas não-texto**: Só recebem aspas se contiverem vírgula ou quebra de linha
- **Preview CSV**: Textarea mostra todos os CSVs concatenados com `-- tabela (N rows)` como separador
- **Botão download**: Mostra `📥 Download N CSV` indicando quantos arquivos serão baixados
- **Import multi-arquivo**: Input com `multiple`, seleciona vários `.sql`/`.xml` de uma vez
- **Auto-detecção de formato**: SQL, XML Designer (`<sql-designer>` ou `<project>`) ou XML genérico
- **Merge de arquivos**: Múltiplos arquivos mergeados num único projeto
- **Parser XML genérico** (`parseGenericXML`): Elementos repetidos viram tabelas, atributos e filhos texto viram colunas, dados populam `tableData`
- Recursivo: grupos aninhados também viram tabelas, colunas novas adicionadas dinamicamente

### v0.12 — Fix Deploy Apache (base relativo)
- **Problema**: Build gerava paths absolutos (`/assets/...`), 404 quando servido em subdiretório do Apache
- **Fix**: `vite.config.js` com `base: './'` — paths relativos (`./assets/...`)
- Funciona em qualquer subdiretório sem configuração extra

---

## Detalhes Técnicos Importantes

### RelationLines (cálculo sem DOM)
Posições calculadas a partir de `table.x`, `table.y` do store + índice da coluna × `ROW_HEIGHT`. Largura lida via `document.querySelector([data-tid])`. Não usa `getBoundingClientRect()`.

### SQL Parser (xmlSerializer.js)
- `extractCreateTables(sql)` — depth-counting de `(` `)` para extrair body do CREATE TABLE
- `splitColumns(body)` — split por vírgula respeitando profundidade de parênteses
- `parseColumnLine(line)` — extrai nome, tipo, tamanho; prioridade: testa tipo sem size antes de tipo com size
- `extractDefault(rest)` — handles: `'string'`, `current_timestamp()`, valores simples
- `splitInsertValues(valuesStr)` — split de valores INSERT respeitando quotes e escapes

### XML Genérico Parser (xmlSerializer.js)
- `parseGenericXML(xmlStr)` — converte qualquer XML em tabelas
- Elementos repetidos com mesmo tag → tabela (ex: `<book>` × 3 → tabela "book")
- Atributos → colunas, filhos texto (leaf nodes) → colunas
- Recursivo: processa grupos aninhados, merge rows em tabelas existentes

### Static Persistence (file-based)
- `saveStatic()` → download `.json` com projeto completo (estrutura + tableData)
- `loadStatic(file)` → `fetch('./static/{file}.json')` para projetos no servidor
- `loadStaticFile(file)` → FileReader para arquivo local
- `initStaticIndex()` → `fetch('./static/index.json')` ao iniciar
- `scripts/build-static-index.mjs` → escaneia `dist/static/*.json`, gera `index.json`

### CSV Export
- `isTextType(typeName, dbKey)` — verifica se tipo é texto via `quote: "'"` no datatypes
- `csvVal(val, isText)` — remove aspas internas, envolve texto com `"..."`
- `buildTableCSV(table, rows, dbKey)` — gera CSV de uma tabela
- Download: um `.csv` por tabela via file-saver

### Zoom/Pan
CSS `transform: translate(px, py) scale(zoom)` no canvas container. Pan via mouse drag no fundo, zoom via wheel. Reset view centraliza.

### Auto-Align
Lê `offsetWidth` de cada `.table-card[data-tid]`, posiciona sequencialmente com `x += width + 1`, todas em `y: 0`.

---

## Notas para Próximas Sessões

- **Idioma**: Respostas em Português (BR)
- **Projeto**: `/var/www/html/sql/sql-designer`
- **Referência antiga**: `/var/www/html/sql/sql_old`
- **Formato SQL do usuário**: MySQL dumps reais com `IF NOT EXISTS`, backticks, `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`, `current_timestamp()`
- **Preferência visual**: Dark padrão, light com cinzas suaves
- **Arquitetura**: 100% client-side, sem backend
- **Deploy**: Apache servindo de subdiretório, `base: './'` no Vite
- **Build**: `npm run build` = `vite build` + `node scripts/build-static-index.mjs`
- **Static projects**: Salvos como `.json` via download, carregados via fetch ou upload

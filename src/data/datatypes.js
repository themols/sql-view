export const DATABASE_TYPES = {
  mysql: {
    label: 'MySQL',
    groups: [
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'INTEGER', sql: 'INTEGER', hasLength: false, quote: '' },
          { label: 'TINYINT', sql: 'TINYINT', hasLength: false, quote: '' },
          { label: 'SMALLINT', sql: 'SMALLINT', hasLength: false, quote: '' },
          { label: 'MEDIUMINT', sql: 'MEDIUMINT', hasLength: false, quote: '' },
          { label: 'INT', sql: 'INT', hasLength: false, quote: '' },
          { label: 'BIGINT', sql: 'BIGINT', hasLength: false, quote: '' },
          { label: 'DECIMAL', sql: 'DECIMAL', hasLength: true, quote: '' },
          { label: 'FLOAT', sql: 'FLOAT', hasLength: false, quote: '' },
          { label: 'DOUBLE', sql: 'DOUBLE', hasLength: false, quote: '' },
          { label: 'BOOLEAN', sql: 'BOOLEAN', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Character', color: '#ffc8c8',
        types: [
          { label: 'CHAR', sql: 'CHAR', hasLength: true, quote: "'" },
          { label: 'VARCHAR', sql: 'VARCHAR', hasLength: true, quote: "'" },
          { label: 'TINYTEXT', sql: 'TINYTEXT', hasLength: false, quote: "'" },
          { label: 'TEXT', sql: 'TEXT', hasLength: false, quote: "'" },
          { label: 'MEDIUMTEXT', sql: 'MEDIUMTEXT', hasLength: false, quote: "'" },
          { label: 'LONGTEXT', sql: 'LONGTEXT', hasLength: false, quote: "'" },
          { label: 'BINARY', sql: 'BINARY', hasLength: true, quote: "'" },
          { label: 'VARBINARY', sql: 'VARBINARY', hasLength: true, quote: "'" },
          { label: 'BLOB', sql: 'BLOB', hasLength: false, quote: "'" },
          { label: 'JSON', sql: 'JSON', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'DATE', sql: 'DATE', hasLength: false, quote: "'" },
          { label: 'TIME', sql: 'TIME', hasLength: false, quote: "'" },
          { label: 'DATETIME', sql: 'DATETIME', hasLength: false, quote: "'" },
          { label: 'TIMESTAMP', sql: 'TIMESTAMP', hasLength: false, quote: "'" },
          { label: 'YEAR', sql: 'YEAR', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Miscellaneous', color: '#c8c8ff',
        types: [
          { label: 'ENUM', sql: 'ENUM', hasLength: true, quote: '' },
          { label: 'SET', sql: 'SET', hasLength: true, quote: '' },
          { label: 'BIT', sql: 'BIT', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  postgresql: {
    label: 'PostgreSQL',
    groups: [
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'INTEGER', sql: 'INTEGER', hasLength: false, quote: '' },
          { label: 'SMALLINT', sql: 'SMALLINT', hasLength: false, quote: '' },
          { label: 'BIGINT', sql: 'BIGINT', hasLength: false, quote: '' },
          { label: 'DECIMAL', sql: 'DECIMAL', hasLength: true, quote: '' },
          { label: 'NUMERIC', sql: 'NUMERIC', hasLength: true, quote: '' },
          { label: 'SERIAL', sql: 'SERIAL', hasLength: false, quote: '' },
          { label: 'BIGSERIAL', sql: 'BIGSERIAL', hasLength: false, quote: '' },
          { label: 'REAL', sql: 'REAL', hasLength: false, quote: '' },
          { label: 'FLOAT', sql: 'FLOAT', hasLength: false, quote: '' },
          { label: 'DOUBLE PRECISION', sql: 'DOUBLE PRECISION', hasLength: false, quote: '' },
          { label: 'BOOLEAN', sql: 'BOOLEAN', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Character', color: '#ffc8c8',
        types: [
          { label: 'CHAR', sql: 'CHAR', hasLength: true, quote: "'" },
          { label: 'VARCHAR', sql: 'VARCHAR', hasLength: true, quote: "'" },
          { label: 'TEXT', sql: 'TEXT', hasLength: false, quote: "'" },
          { label: 'BYTEA', sql: 'BYTEA', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'DATE', sql: 'DATE', hasLength: false, quote: "'" },
          { label: 'TIME', sql: 'TIME', hasLength: true, quote: "'" },
          { label: 'TIME WITH TIME ZONE', sql: 'TIME WITH TIME ZONE', hasLength: false, quote: "'" },
          { label: 'INTERVAL', sql: 'INTERVAL', hasLength: true, quote: "'" },
          { label: 'TIMESTAMP', sql: 'TIMESTAMP', hasLength: true, quote: "'" },
          { label: 'TIMESTAMP WITH TIME ZONE', sql: 'TIMESTAMP WITH TIME ZONE', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Miscellaneous', color: '#c8c8ff',
        types: [
          { label: 'UUID', sql: 'UUID', hasLength: false, quote: "'" },
          { label: 'JSON', sql: 'JSON', hasLength: false, quote: "'" },
          { label: 'JSONB', sql: 'JSONB', hasLength: false, quote: "'" },
          { label: 'XML', sql: 'XML', hasLength: false, quote: "'" },
          { label: 'BIT', sql: 'BIT', hasLength: true, quote: "'" },
          { label: 'INET', sql: 'INET', hasLength: false, quote: "'" },
          { label: 'CIDR', sql: 'CIDR', hasLength: false, quote: "'" },
          { label: 'ARRAY', sql: 'ARRAY', hasLength: false, quote: '' },
          { label: 'HSTORE', sql: 'HSTORE', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  sqlserver: {
    label: 'SQL Server',
    groups: [
      {
        label: 'Integer', color: '#eeeeaa',
        types: [
          { label: 'TINYINT', sql: 'tinyint', hasLength: false, quote: '' },
          { label: 'SMALLINT', sql: 'smallint', hasLength: false, quote: '' },
          { label: 'INT', sql: 'int', hasLength: false, quote: '' },
          { label: 'BIGINT', sql: 'bigint', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'MONEY', sql: 'money', hasLength: false, quote: '' },
          { label: 'SMALLMONEY', sql: 'smallmoney', hasLength: false, quote: '' },
          { label: 'REAL', sql: 'real', hasLength: false, quote: '' },
          { label: 'FLOAT', sql: 'float', hasLength: false, quote: '' },
          { label: 'DECIMAL', sql: 'decimal', hasLength: true, quote: '' },
          { label: 'NUMERIC', sql: 'numeric', hasLength: true, quote: '' },
        ]
      },
      {
        label: 'Character', color: '#ffc8c8',
        types: [
          { label: 'CHAR', sql: 'char', hasLength: true, quote: "'" },
          { label: 'VARCHAR', sql: 'varchar', hasLength: true, quote: "'" },
          { label: 'TEXT', sql: 'text', hasLength: false, quote: "'" },
          { label: 'NCHAR', sql: 'nchar', hasLength: true, quote: "'" },
          { label: 'NVARCHAR', sql: 'nvarchar', hasLength: true, quote: "'" },
          { label: 'NTEXT', sql: 'ntext', hasLength: false, quote: "'" },
          { label: 'XML', sql: 'xml', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'DATE', sql: 'date', hasLength: false, quote: "'" },
          { label: 'TIME', sql: 'time', hasLength: false, quote: "'" },
          { label: 'DATETIME', sql: 'datetime', hasLength: false, quote: '' },
          { label: 'DATETIME2', sql: 'datetime2', hasLength: false, quote: '' },
          { label: 'SMALLDATETIME', sql: 'smalldatetime', hasLength: false, quote: '' },
          { label: 'DATETIMEOFFSET', sql: 'datetimeoffset', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Binary', color: '#c8dcff',
        types: [
          { label: 'BINARY', sql: 'binary', hasLength: true, quote: "'" },
          { label: 'VARBINARY', sql: 'varbinary', hasLength: true, quote: "'" },
          { label: 'IMAGE', sql: 'image', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Miscellaneous', color: '#c8c8ff',
        types: [
          { label: 'BIT', sql: 'bit', hasLength: false, quote: '' },
          { label: 'UNIQUEIDENTIFIER', sql: 'uniqueidentifier', hasLength: false, quote: '' },
          { label: 'SQL_VARIANT', sql: 'sql_variant', hasLength: false, quote: '' },
          { label: 'TIMESTAMP', sql: 'timestamp', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  firebird: {
    label: 'Firebird',
    groups: [
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'SMALLINT', sql: 'SMALLINT', hasLength: false, quote: '' },
          { label: 'INTEGER', sql: 'INTEGER', hasLength: false, quote: '' },
          { label: 'BIGINT', sql: 'BIGINT', hasLength: false, quote: '' },
          { label: 'FLOAT', sql: 'FLOAT', hasLength: false, quote: '' },
          { label: 'DOUBLE PRECISION', sql: 'DOUBLE PRECISION', hasLength: false, quote: '' },
          { label: 'DECIMAL', sql: 'DECIMAL', hasLength: true, quote: '' },
          { label: 'NUMERIC', sql: 'NUMERIC', hasLength: true, quote: '' },
          { label: 'BOOLEAN', sql: 'BOOLEAN', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Character', color: '#ffc8c8',
        types: [
          { label: 'CHAR', sql: 'CHAR', hasLength: true, quote: "'" },
          { label: 'VARCHAR', sql: 'VARCHAR', hasLength: true, quote: "'" },
          { label: 'BLOB SUB_TYPE TEXT', sql: 'BLOB SUB_TYPE TEXT', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'DATE', sql: 'DATE', hasLength: false, quote: "'" },
          { label: 'TIME', sql: 'TIME', hasLength: false, quote: "'" },
          { label: 'TIMESTAMP', sql: 'TIMESTAMP', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Binary', color: '#c8c8ff',
        types: [
          { label: 'BLOB', sql: 'BLOB', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  mongodb: {
    label: 'MongoDB',
    groups: [
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'Int32', sql: 'Int32', hasLength: false, quote: '' },
          { label: 'Int64 (Long)', sql: 'Int64', hasLength: false, quote: '' },
          { label: 'Double', sql: 'Double', hasLength: false, quote: '' },
          { label: 'Decimal128', sql: 'Decimal128', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'String & Data', color: '#ffc8c8',
        types: [
          { label: 'String', sql: 'String', hasLength: false, quote: '' },
          { label: 'ObjectId', sql: 'ObjectId', hasLength: false, quote: '' },
          { label: 'Binary', sql: 'Binary', hasLength: false, quote: '' },
          { label: 'UUID', sql: 'UUID', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'Date', sql: 'Date', hasLength: false, quote: '' },
          { label: 'Timestamp', sql: 'Timestamp', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Complex', color: '#c8c8ff',
        types: [
          { label: 'Boolean', sql: 'Boolean', hasLength: false, quote: '' },
          { label: 'Object', sql: 'Object', hasLength: false, quote: '' },
          { label: 'Array', sql: 'Array', hasLength: false, quote: '' },
          { label: 'Null', sql: 'Null', hasLength: false, quote: '' },
          { label: 'Regex', sql: 'Regex', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  sqlite: {
    label: 'SQLite',
    groups: [
      {
        label: 'Affinity', color: '#eeeeaa',
        types: [
          { label: 'TEXT', sql: 'TEXT', hasLength: false, quote: "'" },
          { label: 'NUMERIC', sql: 'NUMERIC', hasLength: false, quote: '' },
          { label: 'INTEGER', sql: 'INTEGER', hasLength: false, quote: '' },
          { label: 'REAL', sql: 'REAL', hasLength: false, quote: '' },
          { label: 'BLOB', sql: 'BLOB', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  oracle: {
    label: 'Oracle',
    groups: [
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'NUMBER', sql: 'NUMBER', hasLength: true, quote: '' },
          { label: 'FLOAT', sql: 'FLOAT', hasLength: false, quote: '' },
          { label: 'BINARY_FLOAT', sql: 'BINARY_FLOAT', hasLength: false, quote: '' },
          { label: 'BINARY_DOUBLE', sql: 'BINARY_DOUBLE', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Character', color: '#ffc8c8',
        types: [
          { label: 'CHAR', sql: 'CHAR', hasLength: true, quote: "'" },
          { label: 'VARCHAR2', sql: 'VARCHAR2', hasLength: true, quote: "'" },
          { label: 'NCHAR', sql: 'NCHAR', hasLength: true, quote: "'" },
          { label: 'NVARCHAR2', sql: 'NVARCHAR2', hasLength: true, quote: "'" },
          { label: 'CLOB', sql: 'CLOB', hasLength: false, quote: "'" },
          { label: 'NCLOB', sql: 'NCLOB', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'DATE', sql: 'DATE', hasLength: false, quote: "'" },
          { label: 'TIMESTAMP', sql: 'TIMESTAMP', hasLength: true, quote: "'" },
          { label: 'INTERVAL YEAR TO MONTH', sql: 'INTERVAL YEAR TO MONTH', hasLength: false, quote: "'" },
          { label: 'INTERVAL DAY TO SECOND', sql: 'INTERVAL DAY TO SECOND', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Binary', color: '#c8c8ff',
        types: [
          { label: 'BLOB', sql: 'BLOB', hasLength: false, quote: '' },
          { label: 'RAW', sql: 'RAW', hasLength: true, quote: '' },
          { label: 'LONG RAW', sql: 'LONG RAW', hasLength: false, quote: '' },
        ]
      }
    ]
  },
  mariadb: {
    label: 'MariaDB',
    groups: [
      {
        label: 'Numeric', color: '#eeeeaa',
        types: [
          { label: 'TINYINT', sql: 'TINYINT', hasLength: false, quote: '' },
          { label: 'SMALLINT', sql: 'SMALLINT', hasLength: false, quote: '' },
          { label: 'MEDIUMINT', sql: 'MEDIUMINT', hasLength: false, quote: '' },
          { label: 'INT', sql: 'INT', hasLength: false, quote: '' },
          { label: 'BIGINT', sql: 'BIGINT', hasLength: false, quote: '' },
          { label: 'DECIMAL', sql: 'DECIMAL', hasLength: true, quote: '' },
          { label: 'FLOAT', sql: 'FLOAT', hasLength: false, quote: '' },
          { label: 'DOUBLE', sql: 'DOUBLE', hasLength: false, quote: '' },
          { label: 'BOOLEAN', sql: 'BOOLEAN', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Character', color: '#ffc8c8',
        types: [
          { label: 'CHAR', sql: 'CHAR', hasLength: true, quote: "'" },
          { label: 'VARCHAR', sql: 'VARCHAR', hasLength: true, quote: "'" },
          { label: 'TEXT', sql: 'TEXT', hasLength: false, quote: "'" },
          { label: 'MEDIUMTEXT', sql: 'MEDIUMTEXT', hasLength: false, quote: "'" },
          { label: 'LONGTEXT', sql: 'LONGTEXT', hasLength: false, quote: "'" },
          { label: 'BLOB', sql: 'BLOB', hasLength: false, quote: "'" },
          { label: 'JSON', sql: 'JSON', hasLength: false, quote: "'" },
        ]
      },
      {
        label: 'Date & Time', color: '#c8ffc8',
        types: [
          { label: 'DATE', sql: 'DATE', hasLength: false, quote: "'" },
          { label: 'TIME', sql: 'TIME', hasLength: false, quote: "'" },
          { label: 'DATETIME', sql: 'DATETIME', hasLength: false, quote: "'" },
          { label: 'TIMESTAMP', sql: 'TIMESTAMP', hasLength: false, quote: "'" },
          { label: 'YEAR', sql: 'YEAR', hasLength: false, quote: '' },
        ]
      },
      {
        label: 'Miscellaneous', color: '#c8c8ff',
        types: [
          { label: 'ENUM', sql: 'ENUM', hasLength: true, quote: '' },
          { label: 'SET', sql: 'SET', hasLength: true, quote: '' },
          { label: 'UUID', sql: 'UUID', hasLength: false, quote: '' },
        ]
      }
    ]
  },
};

export const getAllTypes = (dbKey) => {
  const db = DATABASE_TYPES[dbKey];
  if (!db) return [];
  return db.groups.flatMap(g => g.types.map(t => ({ ...t, group: g.label, groupColor: g.color })));
};

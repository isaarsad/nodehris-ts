// eslint-disable-next-line @typescript-eslint/no-require-imports
require('dotenv').config({
  path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
});

const dbConfig = {
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  username: process.env.PGUSER,
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE,
  dialect: 'postgres',
};

module.exports = {
  development: dbConfig,
  test: dbConfig,
  production: dbConfig,
};

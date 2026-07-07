import { env } from './env.js';
import { Dialect } from 'sequelize';

export const dbConfig = {
  host: env.PGHOST,
  port: env.PGPORT,
  username: env.PGUSER,
  password: env.PGPASSWORD,
  database: env.PGDATABASE,
  dialect: 'postgres' as Dialect,
};

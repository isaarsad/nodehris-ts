import dotenv from 'dotenv';
import path from 'path';

const NODE_ENV = process.env.NODE_ENV || 'development';

dotenv.config({
  path: path.resolve(process.cwd(), NODE_ENV === 'test' ? '.env.test' : '.env'),
});

const dbConfig = {
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  username: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  dialect: 'postgres',
};

const config = {
  app: {
    host: process.env.HOST || '0.0.0.0',
    port: process.env.PORT,
  },
  auth: {
    jwtStrategy: 'forumapi',
    accessTokenKey: process.env.ACCESS_TOKEN_KEY,
    refreshTokenKey: process.env.REFRESH_TOKEN_KEY,
    accessTokenAge: process.env.ACCESS_TOKEN_AGE,
    preAuthTokenKey: process.env.PRE_AUTH_TOKEN_KEY,
    preAuthTokenAge: process.env.PRE_AUTH_TOKEN_AGE,
  },
  database: dbConfig,

  [NODE_ENV]: dbConfig,
};

export default config;

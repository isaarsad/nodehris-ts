import { env } from './env.js';

export const authConfig = {
  jwtStrategy: 'nodehris',
  accessTokenKey: env.ACCESS_TOKEN_KEY,
  refreshTokenKey: env.REFRESH_TOKEN_KEY,
  accessTokenAge: env.ACCESS_TOKEN_AGE,
  preAuthTokenKey: env.PRE_AUTH_TOKEN_KEY,
  preAuthTokenAge: env.PRE_AUTH_TOKEN_AGE,
};

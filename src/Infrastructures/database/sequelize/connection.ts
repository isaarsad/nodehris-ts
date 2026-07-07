import { Sequelize } from 'sequelize';
import { config } from '../../../Commons/config/index.js';

const sequelize = new Sequelize({
  ...config.database,
  logging: process.env.NODE_ENV === 'production' ? false : console.log,
});

export default sequelize;

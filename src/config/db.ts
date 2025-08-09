import dotenv from 'dotenv';
import { resolve } from 'path';
import { Sequelize } from 'sequelize-typescript';

dotenv.config();

const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  models: [resolve(__dirname, '../models')],
  logging: false,
});

export default sequelize;

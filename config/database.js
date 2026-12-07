import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Sequelize } from 'sequelize';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const environment = process.env.NODE_ENV || 'development';
const isQA = environment === 'qa';

const dialect = isQA
  ? (process.env.QA_DB_DIALECT || 'sqlite')
  : (process.env.DEV_DB_DIALECT || 'sqlite');

const storageValue = isQA
  ? (process.env.QA_DB_STORAGE || './database/bookapp-qa.sqlite')
  : (process.env.DEV_DB_STORAGE || './database/bookapp-development.sqlite');

const storage = path.resolve(__dirname, '..', storageValue);

export const sequelize = new Sequelize({
  dialect,
  storage: dialect === 'sqlite' ? storage : undefined,
  logging: environment === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: false
  }
});

export async function connectDatabase() {
  await sequelize.authenticate();
  await sequelize.sync();
  console.log(`Base de datos conectada (${environment}, ${dialect}).`);
}

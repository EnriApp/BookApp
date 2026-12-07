
import app from './app.js';
import { sequelize, connectDatabase } from './config/database.js';

const PORT = process.env.PORT || 6070;

try {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`BookApp está disponible en http://localhost:${PORT}`);
    console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
  });
} catch (error) {
  console.error('No fue posible iniciar BookApp:', error);
  await sequelize.close().catch(() => { });
  process.exit(1);
}

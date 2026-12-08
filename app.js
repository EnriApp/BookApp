import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { engine } from 'express-handlebars';
import homeRoutes from './routes/home.routes.js';
import bookRoutes from './routes/book.routes.js';
import categoryRoutes from './routes/category.routes.js';
import authorRoutes from './routes/author.routes.js';
import publisherRoutes from './routes/publisher.routes.js';

import { sequelize } from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Métricas básicas de BookApp
const metrics = {
  totalRequests: 0,
  successfulRequests: 0,
  errorRequests: 0
};

// Middleware para registrar solicitudes HTTP
app.use((req, res, next) => {
  metrics.totalRequests++;

  res.on('finish', () => {
    if (res.statusCode < 400) {
      metrics.successfulRequests++;
    } else {
      metrics.errorRequests++;
    }
  });

  next();
});

// Registro de solicitudes HTTP (logs)
app.use((req, res, next) => {
  const inicio = Date.now();

  res.on('finish', () => {
    const duracion = Date.now() - inicio;

    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duracion}ms`
    );
    if (res.statusCode >= 500) {
      console.error(
        `ALERTA: Error crítico HTTP ${res.statusCode} en ${req.method} ${req.originalUrl}`
      );
    }
  });

  next();
});

app.engine('hbs', engine({
  extname: '.hbs',
  defaultLayout: 'layout',
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  helpers: {
    eq: (a, b) => String(a) === String(b),
    includes: (array, value) => Array.isArray(array) && array.map(String).includes(String(value)),
    formatDate: (value) => value ? new Date(value).toLocaleDateString('es-DO') : ''
  }
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));

// Health check: verifica el estado de BookApp y SQLite
app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();

    res.status(200).json({
      status: 'OK',
      application: 'BookApp',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health check fallido:', error.message);

    res.status(503).json({
      status: 'ERROR',
      application: 'BookApp',
      database: 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
});

// Métricas de funcionamiento de BookApp
app.get('/metrics', (req, res) => {
  const memory = process.memoryUsage();

  res.status(200).json({
    application: 'BookApp',
    uptimeSeconds: Math.floor(process.uptime()),
    requests: {
      total: metrics.totalRequests,
      successful: metrics.successfulRequests,
      errors: metrics.errorRequests
    },
    memory: {
      rssMB: Number((memory.rss / 1024 / 1024).toFixed(2)),
      heapUsedMB: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
      heapTotalMB: Number((memory.heapTotal / 1024 / 1024).toFixed(2))
    },
    timestamp: new Date().toISOString()
  });
});



app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', homeRoutes);
app.use('/books', bookRoutes);
app.use('/categories', categoryRoutes);
app.use('/authors', authorRoutes);
app.use('/publishers', publisherRoutes);

app.use((req, res) => {
  res.status(404).render('errors/error', {
    title: 'Página no encontrada',
    message: 'La página que intentas visitar no existe.'
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render('errors/error', {
    title: 'Error del servidor',
    message: 'Ocurrió un error inesperado.'
  });
});

export default app;

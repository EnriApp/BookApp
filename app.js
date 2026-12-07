import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { engine } from 'express-handlebars';
import homeRoutes from './routes/home.routes.js';
import bookRoutes from './routes/book.routes.js';
import categoryRoutes from './routes/category.routes.js';
import authorRoutes from './routes/author.routes.js';
import publisherRoutes from './routes/publisher.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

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

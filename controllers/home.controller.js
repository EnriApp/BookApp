import { Op } from 'sequelize';
import { Book, Category, Author, Publisher } from '../models/index.js';

export async function index(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const categoryIds = req.query.category
      ? (Array.isArray(req.query.category) ? req.query.category : [req.query.category])
      : [];

    const where = {};
    if (search) {where.title = { [Op.like]: `%${search}%` };}
    if (categoryIds.length) {where.categoryId = { [Op.in]: categoryIds };}

    const [books, categories] = await Promise.all([
      Book.findAll({
        where,
        include: [Category, Author, Publisher],
        order: [['title', 'ASC']]
      }),
      Category.findAll({ order: [['name', 'ASC']] })
    ]);

    res.render('home/index', {
      title: 'Inicio',
      books,
      categories,
      search,
      selectedCategories: categoryIds,
      hasBooks: books.length > 0
    });
  } catch (error) { next(error); }
}

export async function detail(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id, {
      include: [Category, Author, Publisher]
    });
    if (!book) {return res.status(404).render('errors/error', {
      title: 'Libro no encontrado', message: 'El libro solicitado no existe.'
    });}
    res.render('home/detail', { title: book.title, book });
  } catch (error) { next(error); }
}

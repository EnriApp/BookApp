import { Book, Category, Author, Publisher } from '../models/index.js';

async function getOptions() {
  const [categories, authors, publishers] = await Promise.all([
    Category.findAll({ order: [['name', 'ASC']] }),
    Author.findAll({ order: [['name', 'ASC']] }),
    Publisher.findAll({ order: [['name', 'ASC']] })
  ]);
  return { categories, authors, publishers };
}

function bookFields(book = {}, options = {}) {
  return [
    { name: 'title', label: 'Título del libro', type: 'text', required: true, value: book.title || '' },
    { name: 'publicationYear', label: 'Año de publicación', type: 'number', required: true, value: book.publicationYear || '' },
    { name: 'coverUrl', label: 'URL de la portada', type: 'url', required: true, value: book.coverUrl || '' },
    { name: 'categoryId', label: 'Categoría', type: 'select', required: true, value: book.categoryId || '', options: options.categories.map(x => ({ id: x.id, name: x.name })) },
    { name: 'authorId', label: 'Autor', type: 'select', required: true, value: book.authorId || '', options: options.authors.map(x => ({ id: x.id, name: x.name })) },
    { name: 'publisherId', label: 'Editorial', type: 'select', required: true, value: book.publisherId || '', options: options.publishers.map(x => ({ id: x.id, name: x.name })) }
  ];
}

function missingOptions(options) {
  return [
    !options.categories.length && 'categorías',
    !options.authors.length && 'autores',
    !options.publishers.length && 'editoriales'
  ].filter(Boolean);
}

export async function index(req, res, next) {
  try {
    const books = await Book.findAll({
      include: [Category, Author, Publisher],
      order: [['id', 'DESC']]
    });
    res.render('books/list', { title: 'Mantenimiento de libros', books, hasBooks: books.length > 0 });
  } catch (error) { next(error); }
}

export async function createForm(req, res, next) {
  try {
    const options = await getOptions();
    const missing = missingOptions(options);
    res.render('books/form', {
      title: 'Crear libro', action: '/books', method: 'POST',
      fields: bookFields({}, options), submitLabel: 'Crear libro',
      missingOptions: missing, canSave: missing.length === 0
    });
  } catch (error) { next(error); }
}

export async function create(req, res, next) {
  try {
    const options = await getOptions();
    const missing = missingOptions(options);
    if (missing.length) {return res.status(422).render('books/form', {
      title: 'Crear libro', action: '/books', method: 'POST',
      fields: bookFields(req.body, options), submitLabel: 'Crear libro',
      missingOptions: missing, canSave: false
    });}

    await Book.create({
      title: (req.body.title || '').trim(),
      publicationYear: Number(req.body.publicationYear),
      coverUrl: (req.body.coverUrl || '').trim(),
      categoryId: req.body.categoryId,
      authorId: req.body.authorId,
      publisherId: req.body.publisherId
    });
    res.redirect('/books');
  } catch (error) {
    if (error.name?.startsWith('Sequelize')) {
      const options = await getOptions();
      return res.status(422).render('books/form', {
        title: 'Crear libro', action: '/books', method: 'POST',
        fields: bookFields(req.body, options), submitLabel: 'Crear libro',
        missingOptions: missingOptions(options), canSave: true,
        errorMessage: error.errors?.[0]?.message || 'Comprueba los campos.'
      });
    }
    next(error);
  }
}

export async function editForm(req, res, next) {
  try {
    const [book, options] = await Promise.all([Book.findByPk(req.params.id), getOptions()]);
    if (!book) {return res.redirect('/books');}
    const missing = missingOptions(options);
    res.render('books/form', {
      title: 'Editar libro', action: `/books/${book.id}?_method=PUT`, method: 'POST',
      fields: bookFields(book, options), submitLabel: 'Guardar cambios',
      missingOptions: missing, canSave: missing.length === 0,
      currentCover: book.coverUrl
    });
  } catch (error) { next(error); }
}

export async function update(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {return res.redirect('/books');}
    const options = await getOptions();
    const missing = missingOptions(options);
    if (missing.length) {return res.status(422).render('books/form', {
      title: 'Editar libro', action: `/books/${book.id}?_method=PUT`, method: 'POST',
      fields: bookFields({ ...book.toJSON(), ...req.body }, options),
      submitLabel: 'Guardar cambios', missingOptions: missing, canSave: false,
      currentCover: book.coverUrl
    });}
    await book.update({
      title: (req.body.title || '').trim(),
      publicationYear: Number(req.body.publicationYear),
      coverUrl: (req.body.coverUrl || '').trim(),
      categoryId: req.body.categoryId,
      authorId: req.body.authorId,
      publisherId: req.body.publisherId
    });
    res.redirect('/books');
  } catch (error) {
    if (error.name?.startsWith('Sequelize')) {
      const [book, options] = await Promise.all([Book.findByPk(req.params.id), getOptions()]);
      return res.status(422).render('books/form', {
        title: 'Editar libro', action: `/books/${req.params.id}?_method=PUT`, method: 'POST',
        fields: bookFields({ ...book?.toJSON(), ...req.body }, options),
        submitLabel: 'Guardar cambios', missingOptions: missingOptions(options),
        canSave: true, currentCover: book?.coverUrl,
        errorMessage: error.errors?.[0]?.message || 'Comprueba los campos.'
      });
    }
    next(error);
  }
}

export async function confirmDelete(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {return res.redirect('/books');}
    res.render('books/confirm-delete', { title: 'Eliminar libro', book });
  } catch (error) { next(error); }
}

export async function destroy(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (book) {await book.destroy();}
    res.redirect('/books');
  } catch (error) { next(error); }
}

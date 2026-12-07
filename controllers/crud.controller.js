import { Book, Category, Author, Publisher } from '../models/index.js';

const configs = {
  categories: {
    Model: Category, title: 'Categorías', singular: 'categoría',
    fields: [
      { name: 'name', label: 'Nombre', required: true, type: 'text' },
      { name: 'description', label: 'Descripción', required: true, type: 'textarea' }
    ],
    columns: [
      { name: 'name', label: 'Nombre' },
      { name: 'description', label: 'Descripción' },
      { name: 'bookCount', label: 'Libros' }
    ],
    countAssociation: 'Books'
  },
  authors: {
    Model: Author, title: 'Autores', singular: 'autor',
    fields: [
      { name: 'name', label: 'Nombre del autor', required: true, type: 'text' },
      { name: 'email', label: 'Correo electrónico', required: true, type: 'email' }
    ],
    columns: [
      { name: 'name', label: 'Nombre' },
      { name: 'email', label: 'Correo' },
      { name: 'bookCount', label: 'Libros' }
    ],
    countAssociation: 'Books'
  },
  publishers: {
    Model: Publisher, title: 'Editoriales', singular: 'editorial',
    fields: [
      { name: 'name', label: 'Nombre de la editorial', required: true, type: 'text' },
      { name: 'phone', label: 'Teléfono', required: true, type: 'text' },
      { name: 'country', label: 'País', required: true, type: 'text' }
    ],
    columns: [
      { name: 'name', label: 'Editorial' },
      { name: 'phone', label: 'Teléfono' },
      { name: 'country', label: 'País' },
      { name: 'bookCount', label: 'Libros' }
    ],
    countAssociation: 'Books'
  }
};

function configFor(resource) {
  const config = configs[resource];
  if (!config) {throw new Error(`Mantenimiento desconocido: ${resource}`);}
  return config;
}

function formFields(config, values = {}) {
  return config.fields.map(field => ({ ...field, value: values[field.name] ?? '' }));
}

export function createCrudController(resource) {
  const config = configFor(resource);
  const { Model, title, singular } = config;

  return {
    async index(req, res, next) {
      try {
        const rows = await Model.findAll({
          include: [{ model: Book, required: false, attributes: ['id'] }],
          order: [['id', 'DESC']]
        });
        const records = rows.map(row => ({
          ...row.toJSON(),
          bookCount: row.Books?.length || 0
        }));
        res.render('crud/list', {
          title, resource, singular, columns: config.columns,
          records, hasRecords: records.length > 0
        });
      } catch (error) { next(error); }
    },

    async createForm(req, res, next) {
      try {
        res.render('crud/form', {
          title: `Crear ${singular}`, resource, singular,
          action: `/${resource}`, method: 'POST',
          fields: formFields(config), submitLabel: `Crear ${singular}`
        });
      } catch (error) { next(error); }
    },

    async create(req, res, next) {
      try {
        const values = {};
        for (const field of config.fields) {values[field.name] = (req.body[field.name] || '').trim();}
        await Model.create(values);
        req.sessionMessage = `${singular[0].toUpperCase()}${singular.slice(1)} creada correctamente.`;
        res.redirect(`/${resource}`);
      } catch (error) {
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
          return res.status(422).render('crud/form', {
            title: `Crear ${singular}`, resource, singular, action: `/${resource}`,
            method: 'POST', fields: formFields(config, req.body),
            submitLabel: `Crear ${singular}`, errorMessage: error.errors?.[0]?.message || 'Revisa los datos.'
          });
        }
        next(error);
      }
    },

    async editForm(req, res, next) {
      try {
        const record = await Model.findByPk(req.params.id);
        if (!record) {return res.redirect(`/${resource}`);}
        res.render('crud/form', {
          title: `Editar ${singular}`, resource, singular,
          action: `/${resource}/${record.id}?_method=PUT`, method: 'POST',
          fields: formFields(config, record), submitLabel: 'Guardar cambios'
        });
      } catch (error) { next(error); }
    },

    async update(req, res, next) {
      try {
        const record = await Model.findByPk(req.params.id);
        if (!record) {return res.redirect(`/${resource}`);}
        const values = {};
        for (const field of config.fields) {values[field.name] = (req.body[field.name] || '').trim();}
        await record.update(values);
        res.redirect(`/${resource}`);
      } catch (error) {
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
          const record = await Model.findByPk(req.params.id);
          return res.status(422).render('crud/form', {
            title: `Editar ${singular}`, resource, singular,
            action: `/${resource}/${req.params.id}?_method=PUT`, method: 'POST',
            fields: formFields(config, { ...record?.toJSON(), ...req.body }),
            submitLabel: 'Guardar cambios', errorMessage: error.errors?.[0]?.message || 'Revisa los datos.'
          });
        }
        next(error);
      }
    },

    async confirmDelete(req, res, next) {
      try {
        const record = await Model.findByPk(req.params.id);
        if (!record) {return res.redirect(`/${resource}`);}
        res.render('crud/confirm-delete', {
          title: `Eliminar ${singular}`, resource, record,
          displayName: record.name, question: `¿Está seguro que desea eliminar esta ${singular}?`
        });
      } catch (error) { next(error); }
    },

    async destroy(req, res, next) {
      try {
        const record = await Model.findByPk(req.params.id);
        if (record) {await record.destroy();}
        res.redirect(`/${resource}`);
      } catch (error) {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
          return res.status(409).render('errors/error', {
            title: 'No se puede eliminar',
            message: `No es posible eliminar esta ${singular} porque tiene libros asociados. Primero cambia o elimina esos libros.`
          });
        }
        next(error);
      }
    }
  };
}

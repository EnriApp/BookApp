import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Category = sequelize.define('Category', {
  name: {
    type: DataTypes.STRING(120),
    allowNull: false,
    unique: true,
    validate: { notEmpty: { msg: 'El nombre de la categoría es obligatorio.' } }
  },
  description: {
    type: DataTypes.STRING(1000),
    allowNull: false,
    validate: { notEmpty: { msg: 'La descripción es obligatoria.' } }
  }
});

export const Author = sequelize.define('Author', {
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: { notEmpty: { msg: 'El nombre del autor es obligatorio.' } }
  },
  email: {
    type: DataTypes.STRING(180),
    allowNull: false,
    unique: true,
    validate: { isEmail: { msg: 'Introduce un correo electrónico válido.' }, notEmpty: true }
  }
});

export const Publisher = sequelize.define('Publisher', {
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: { notEmpty: { msg: 'El nombre de la editorial es obligatorio.' } }
  },
  phone: {
    type: DataTypes.STRING(40),
    allowNull: false,
    validate: { notEmpty: { msg: 'El teléfono es obligatorio.' } }
  },
  country: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: { msg: 'El país es obligatorio.' } }
  }
});

export const Book = sequelize.define('Book', {
  title: {
    type: DataTypes.STRING(180),
    allowNull: false,
    validate: { notEmpty: { msg: 'El título es obligatorio.' } }
  },
  publicationYear: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: { args: [1], msg: 'El año debe ser mayor que cero.' },
      max: { args: [2100], msg: 'Introduce un año válido.' }
    }
  },
  coverUrl: {
    type: DataTypes.STRING(1000),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La URL de portada es obligatoria.' },
      isUrl: { msg: 'La portada debe ser una URL válida.' }
    }
  }
});

Category.hasMany(Book, { foreignKey: { name: 'categoryId', allowNull: false }, onDelete: 'RESTRICT' });
Book.belongsTo(Category, { foreignKey: { name: 'categoryId', allowNull: false } });

Author.hasMany(Book, { foreignKey: { name: 'authorId', allowNull: false }, onDelete: 'RESTRICT' });
Book.belongsTo(Author, { foreignKey: { name: 'authorId', allowNull: false } });

Publisher.hasMany(Book, { foreignKey: { name: 'publisherId', allowNull: false }, onDelete: 'RESTRICT' });
Book.belongsTo(Publisher, { foreignKey: { name: 'publisherId', allowNull: false } });

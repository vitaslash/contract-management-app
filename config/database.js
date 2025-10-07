const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// Настройки базы данных
const sequelize = new Sequelize({
  dialect: process.env.DB_DIALECT || 'sqlite',
  storage: process.env.DB_NAME ? path.join(__dirname, '..', process.env.DB_NAME) : path.join(__dirname, '..', 'contract_management.db'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true,
  },
});

// Тестирование подключения к базе данных
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Подключение к базе данных установлено успешно.');
  } catch (error) {
    console.error('Не удалось подключиться к базе данных:', error);
  }
};

module.exports = {
  sequelize,
  testConnection,
  Sequelize,
};

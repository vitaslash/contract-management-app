const { sequelize } = require('../config/database');

// Импорт моделей
const Department = require('./Department');
const User = require('./User');
const Contract = require('./Contract');
const Document = require('./Document');

// Определение ассоциаций (связей)

// Department --> User (один ко многим)
Department.hasMany(User, {
  foreignKey: 'department_id',
  as: 'users',
});
User.belongsTo(Department, {
  foreignKey: 'department_id',
  as: 'department',
});

// Department --> Contract (один ко многим)
Department.hasMany(Contract, {
  foreignKey: 'department_id',
  as: 'contracts',
});
Contract.belongsTo(Department, {
  foreignKey: 'department_id',
  as: 'department',
});

// User --> Contract (created_by - один ко многим)
User.hasMany(Contract, {
  foreignKey: 'created_by',
  as: 'created_contracts',
});
Contract.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator',
});

// User --> Contract (approved_by - один ко многим)
User.hasMany(Contract, {
  foreignKey: 'approved_by',
  as: 'approved_contracts',
});
Contract.belongsTo(User, {
  foreignKey: 'approved_by',
  as: 'approver',
});

// User --> Document (uploaded_by - один ко многим)
User.hasMany(Document, {
  foreignKey: 'uploaded_by',
  as: 'uploaded_documents',
});
Document.belongsTo(User, {
  foreignKey: 'uploaded_by',
  as: 'uploader',
});

// Contract --> Document (один ко многим)
Contract.hasMany(Document, {
  foreignKey: 'contract_id',
  as: 'documents',
});
Document.belongsTo(Contract, {
  foreignKey: 'contract_id',
  as: 'contract',
});

// Функция инициализации базы данных
const initDatabase = async () => {
  try {
    // Синхронизация моделей с базой данных
    await sequelize.sync({ force: false }); // Используй force: true только для разработки
    console.log('Модели синхронизированы с базой данных.');
  } catch (error) {
    console.error('Ошибка синхронизации моделей:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  Department,
  User,
  Contract,
  Document,
  initDatabase,
};

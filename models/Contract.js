const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Contract = sequelize.define('contracts', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  contract_number: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 100],
    },
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 200],
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  supplier_name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100],
    },
  },
  contract_value: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    validate: {
      min: 0,
    },
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'RUB',
    allowNull: false,
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('draft', 'active', 'suspended', 'terminated', 'completed'),
    defaultValue: 'draft',
    allowNull: false,
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'departments',
      key: 'id',
    },
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  approved_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  approval_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  indexes: [
    {
      unique: true,
      fields: ['contract_number'],
    },
    {
      fields: ['department_id'],
    },
    {
      fields: ['created_by'],
    },
    {
      fields: ['status'],
    },
    {
      fields: ['start_date'],
    },
    {
      fields: ['end_date'],
    },
  ],
  scopes: {
    active: {
      where: {
        status: 'active',
      },
    },
    byDepartment: function(departmentId) {
      return {
        where: {
          department_id: departmentId,
        },
      };
    },
  },
});

// Валидация дат
Contract.beforeSave(async (contract) => {
  if (contract.start_date && contract.end_date) {
    if (new Date(contract.start_date) >= new Date(contract.end_date)) {
      throw new Error('Дата окончания должна быть позже даты начала');
    }
  }
});

module.exports = Contract;

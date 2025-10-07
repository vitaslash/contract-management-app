const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const path = require('path');

const Document = sequelize.define('documents', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  original_name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255],
    },
  },
  filename: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255],
    },
  },
  mime_type: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100],
    },
  },
  path: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  size: {
    type: DataTypes.BIGINT,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  hash: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [32, 128], // MD5 или SHA-256
    },
  },
  document_type: {
    type: DataTypes.ENUM(
      'contract_main',
      'contract_appendix',
      'specifications',
      'technical_docs',
      'financial_docs',
      'legal_docs',
      'other'
    ),
    defaultValue: 'other',
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  version: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
  contract_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'contracts',
      key: 'id',
    },
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  access_level: {
    type: DataTypes.ENUM('public', 'restricted', 'confidential'),
    defaultValue: 'restricted',
    allowNull: false,
  },
}, {
  indexes: [
    {
      fields: ['contract_id'],
    },
    {
      fields: ['uploaded_by'],
    },
    {
      fields: ['document_type'],
    },
    {
      fields: ['filename'],
    },
    {
      unique: true,
      fields: ['contract_id', 'original_name', 'version'],
    },
  ],
  scopes: {
    byContract: function(contractId) {
      return {
        where: {
          contract_id: contractId,
        },
      };
    },
    byType: function(documentType) {
      return {
        where: {
          document_type: documentType,
        },
      };
    },
  },
});

// Метод получения полного пути к файлу
Document.prototype.getFullPath = function() {
  return path.join(this.path, this.filename);
};

// Метод получения URL для скачивания
Document.prototype.getDownloadUrl = function() {
  return `/api/documents/download/${this.id}`;
};

// Метод получения размера в читаемом формате
Document.prototype.getReadableSize = function() {
  const size = this.size;
  const units = ['B', 'KB', 'MB', 'GB'];
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
};

module.exports = Document;

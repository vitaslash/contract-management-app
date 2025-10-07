const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const { Document, Contract } = require('../models');

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      const uploadDir = path.join(__dirname, '..', process.env.UPLOAD_PATH || './uploads');

      // Создание директории, если она не существует
      await fs.mkdir(uploadDir, { recursive: true });

      // Создание поддиректории по дате для организации файлов
      const dateDir = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const fullDir = path.join(uploadDir, dateDir);
      await fs.mkdir(fullDir, { recursive: true });

      cb(null, fullDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    // Генерация уникального имени файла
    const uniqueName = Date.now() + '-' + crypto.randomBytes(6).toString('hex') + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

// Фильтр типов файлов
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/gif',
    'text/plain',
    'application/rtf',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Недопустимый тип файла. Разрешены: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, GIF, TXT, RTF'), false);
  }
};

// Ограничение размера файла
const uploadLimits = {
  fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB по умолчанию
};

// Создание middleware для загрузки
const upload = multer({
  storage,
  fileFilter,
  limits: uploadLimits,
});

// Валидация данных документа
const validateDocument = [
  body('contract_id')
    .isInt({ min: 1 })
    .withMessage('ID контракта должен быть положительным числом'),
  body('document_type')
    .isIn([
      'contract_main',
      'contract_appendix',
      'specifications',
      'technical_docs',
      'financial_docs',
      'legal_docs',
      'other'
    ])
    .withMessage('Недопустимый тип документа'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Описание должно содержать не более 500 символов'),
];

// Загрузка документа
const uploadDocument = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ошибка валидации',
        errors: errors.array(),
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Файл не был загружен',
      });
    }

    const { contract_id, document_type, description, access_level = 'restricted' } = req.body;

    // Проверка существования контракта
    const contract = await Contract.findByPk(contract_id);
    if (!contract) {
      // Удаление загруженного файла в случае ошибки
      await fs.unlink(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Контракт не найден',
      });
    }

    // Проверка доступа к контракту
    if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
      if (!req.user.department_id || req.user.department_id !== contract.department_id) {
        await fs.unlink(req.file.path);
        return res.status(403).json({
          success: false,
          message: 'У вас нет доступа к загрузке документов для этого контракта',
        });
      }
    }

    // Генерация хэша файла для проверки целостности
    const fileBuffer = await fs.readFile(req.file.path);
    const hash = crypto.createHash('md5').update(fileBuffer).digest('hex');

    // Проверка, не был ли уже загружен такой файл
    const existingDocument = await Document.findOne({
      where: {
        contract_id,
        hash,
      },
    });

    if (existingDocument) {
      await fs.unlink(req.file.path);
      return res.status(409).json({
        success: false,
        message: 'Такой документ уже был загружен для этого контракта',
      });
    }

    // Создание записи документа в базе данных
    const document = await Document.create({
      original_name: req.file.originalname,
      filename: req.file.filename,
      mime_type: req.file.mimetype,
      path: path.relative(path.join(__dirname, '..'), req.file.destination),
      size: req.file.size,
      hash,
      document_type,
      description,
      version: 1,
      contract_id,
      uploaded_by: req.user.id,
      access_level,
    });

    res.status(201).json({
      success: true,
      message: 'Документ загружен успешно',
      data: { document },
    });
  } catch (error) {
    console.error('Ошибка загрузки документа:', error);

    // Удаление файла в случае ошибки
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Ошибка удаления файла:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при загрузке документа',
    });
  }
};

// Получение списка документов контракта
const getContractDocuments = async (req, res) => {
  try {
    const { contractId } = req.params;

    // Проверка доступа к контракту через middleware
    const contract = req.contract;

    const documents = await Document.findAll({
      where: { contract_id: contractId },
      include: [{
        model: require('../models').User,
        as: 'uploader',
        attributes: ['id', 'first_name', 'last_name', 'username'],
      }],
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    console.error('Ошибка получения документов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении документов',
    });
  }
};

// Скачивание документа
const downloadDocument = async (req, res) => {
  try {
    const documentId = req.params.id;

    const document = await Document.findByPk(documentId, {
      include: [{
        model: Contract,
        as: 'contract',
        include: [{
          model: require('../models').Department,
          as: 'department',
        }],
      }],
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Документ не найден',
      });
    }

    // Проверка доступа
    if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
      if (!req.user.department_id || req.user.department_id !== document.contract.department_id) {
        return res.status(403).json({
          success: false,
          message: 'Доступ к документу запрещен',
        });
      }
    }

    const filePath = path.join(__dirname, '..', document.path, document.filename);

    // Проверка существования файла
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: 'Файл не найден на сервере',
      });
    }

    // Отправка файла для скачивания
    res.download(filePath, document.original_name, (err) => {
      if (err) {
        console.error('Ошибка при скачивании файла:', err);
        // Не отправляем ответ, так как headers уже отправлены
      }
    });
  } catch (error) {
    console.error('Ошибка скачивания документа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при скачивании документа',
    });
  }
};

// Получение информации о документе
const getDocumentInfo = async (req, res) => {
  try {
    const documentId = req.params.id;

    const document = await Document.findByPk(documentId, {
      include: [
        {
          model: require('../models').User,
          as: 'uploader',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'contract_number', 'title'],
          include: [{
            model: require('../models').Department,
            as: 'department',
            attributes: ['id', 'name', 'code'],
          }],
        },
      ],
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Документ не найден',
      });
    }

    // Проверка доступа к документу
    if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
      if (!req.user.department_id || req.user.department_id !== document.contract.department_id) {
        return res.status(403).json({
          success: false,
          message: 'Доступ к документу запрещен',
        });
      }
    }

    res.json({
      success: true,
      data: { document },
    });
  } catch (error) {
    console.error('Ошибка получения информации о документе:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении информации о документе',
    });
  }
};

// Удаление документа
const deleteDocument = async (req, res) => {
  try {
    const documentId = req.params.id;

    const document = await Document.findByPk(documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Документ не найден',
      });
    }

    // Проверка прав на удаление (только загрузивший пользователь, админ или менеджер контрактов)
    if (req.user.role !== 'admin' &&
        req.user.role !== 'contract_manager' &&
        req.user.id !== document.uploaded_by) {
      return res.status(403).json({
        success: false,
        message: 'У вас нет прав на удаление этого документа',
      });
    }

    // Удаление файла с диска
    const filePath = path.join(__dirname, '..', document.path, document.filename);
    try {
      await fs.unlink(filePath);
    } catch (fileError) {
      console.warn('Не удалось удалить файл с диска:', fileError);
    }

    // Удаление записи из базы данных
    await document.destroy();

    res.json({
      success: true,
      message: 'Документ удален успешно',
    });
  } catch (error) {
    console.error('Ошибка удаления документа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении документа',
    });
  }
};

module.exports = {
  upload,
  uploadDocument,
  getContractDocuments,
  downloadDocument,
  getDocumentInfo,
  deleteDocument,
  validateDocument,
  uploadLimits,
};

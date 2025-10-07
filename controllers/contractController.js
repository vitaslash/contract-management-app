const { body, validationResult } = require('express-validator');
const { Contract, Department, User, Document } = require('../models');
const { Op } = require('sequelize');

// Валидация данных контракта
const validateContract = [
  body('contract_number')
    .trim()
    .notEmpty()
    .withMessage('Номер контракта обязателен')
    .isLength({ min: 1, max: 100 })
    .withMessage('Номер контракта должен содержать от 1 до 100 символов'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Название контракта обязательно')
    .isLength({ min: 1, max: 200 })
    .withMessage('Название должно содержать от 1 до 200 символов'),
  body('supplier_name')
    .trim()
    .notEmpty()
    .withMessage('Название поставщика обязательно')
    .isLength({ min: 1, max: 100 })
    .withMessage('Название поставщика должно содержать от 1 до 100 символов'),
  body('department_id')
    .isInt({ min: 1 })
    .withMessage('ID департамента должен быть положительным числом'),
  body('start_date')
    .isISO8601()
    .withMessage('Дата начала должна быть в формате ISO8601'),
  body('end_date')
    .isISO8601()
    .withMessage('Дата окончания должна быть в формате ISO8601'),
  body('contract_value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Стоимость контракта должна быть положительным числом'),
  body('status')
    .optional()
    .isIn(['draft', 'active', 'suspended', 'terminated', 'completed'])
    .withMessage('Недопустимый статус контракта'),
];

// Получение списка контрактов с фильтрами
const getContracts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      department_id,
      supplier_name,
      start_date_from,
      start_date_to,
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    // Фильтр по роли пользователя
    if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
      // Обычные пользователи видят только контракты своего департамента
      if (!req.user.department_id) {
        return res.json({
          success: true,
          data: {
            contracts: [],
            pagination: {
              page: parseInt(page),
              limit: parseInt(limit),
              total: 0,
              pages: 0,
            },
          },
        });
      }
      whereClause.department_id = req.user.department_id;
    } else if (department_id) {
      // Админы и менеджеры могут фильтровать по департаменту
      whereClause.department_id = department_id;
    }

    // Дополнительные фильтры
    if (search) {
      whereClause[Op.or] = [
        { contract_number: { [Op.iLike]: `%${search}%` } },
        { title: { [Op.iLike]: `%${search}%` } },
        { supplier_name: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (status) {
      whereClause.status = status;
    }

    if (supplier_name) {
      whereClause.supplier_name = { [Op.iLike]: `%${supplier_name}%` };
    }

    if (start_date_from || start_date_to) {
      whereClause.start_date = {};
      if (start_date_from) whereClause.start_date[Op.gte] = start_date_from;
      if (start_date_to) whereClause.start_date[Op.lte] = start_date_to;
    }

    const contracts = await Contract.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code'],
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'first_name', 'last_name', 'username'],
          required: false,
        },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      success: true,
      data: {
        contracts: contracts.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: contracts.count,
          pages: Math.ceil(contracts.count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Ошибка получения контрактов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении контрактов',
    });
  }
};

// Получение контракта по ID
const getContractById = async (req, res) => {
  try {
    const contractId = req.params.id;

    const contract = await Contract.findByPk(contractId, {
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code', 'description'],
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name', 'username', 'email'],
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'first_name', 'last_name', 'username', 'email'],
          required: false,
        },
        {
          model: Document,
          as: 'documents',
          attributes: ['id', 'original_name', 'document_type', 'size', 'mime_type', 'uploaded_at'],
          order: [['created_at', 'DESC']],
        },
      ],
    });

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Контракт не найден',
      });
    }

    // Проверка доступа для пользователей департамента
    if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
      if (!req.user.department_id || req.user.department_id !== contract.department_id) {
        return res.status(403).json({
          success: false,
          message: 'Доступ запрещен',
        });
      }
    }

    res.json({
      success: true,
      data: { contract },
    });
  } catch (error) {
    console.error('Ошибка получения контракта:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении контракта',
    });
  }
};

// Создание нового контракта
const createContract = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ошибка валидации',
        errors: errors.array(),
      });
    }

    const {
      contract_number,
      title,
      description,
      supplier_name,
      department_id,
      contract_value,
      currency = 'RUB',
      start_date,
      end_date,
      status = 'draft',
      notes,
    } = req.body;

    // Проверка уникальности номера контракта
    const existingContract = await Contract.findOne({
      where: { contract_number },
    });

    if (existingContract) {
      return res.status(409).json({
        success: false,
        message: 'Контракт с таким номером уже существует',
      });
    }

    // Проверка существования департамента
    const department = await Department.findByPk(department_id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Департамент не найден',
      });
    }

    // Проверка прав доступа к департаменту
    if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
      if (!req.user.department_id || req.user.department_id !== department_id) {
        return res.status(403).json({
          success: false,
          message: 'У вас нет прав создавать контракты для этого департамента',
        });
      }
    }

    // Создание контракта
    const contract = await Contract.create({
      contract_number,
      title,
      description,
      supplier_name,
      department_id,
      contract_value,
      currency,
      start_date,
      end_date,
      status,
      created_by: req.user.id,
      notes,
    });

    // Получение созданного контракта с связями
    const contractWithRelations = await Contract.findByPk(contract.id, {
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code'],
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Контракт создан успешно',
      data: { contract: contractWithRelations },
    });
  } catch (error) {
    console.error('Ошибка создания контракта:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании контракта',
    });
  }
};

// Обновление контракта
const updateContract = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ошибка валидации',
        errors: errors.array(),
      });
    }

    const contractId = req.params.id;
    const contract = req.contract; // Из middleware

    const {
      contract_number,
      title,
      description,
      supplier_name,
      contract_value,
      currency,
      start_date,
      end_date,
      status,
      notes,
    } = req.body;

    // Проверка уникальности номера контракта
    if (contract_number && contract_number !== contract.contract_number) {
      const existingContract = await Contract.findOne({
        where: { contract_number },
      });

      if (existingContract) {
        return res.status(409).json({
          success: false,
          message: 'Контракт с таким номером уже существует',
        });
      }
    }

    // Обновление контракта
    await contract.update({
      contract_number: contract_number || contract.contract_number,
      title: title || contract.title,
      description: description !== undefined ? description : contract.description,
      supplier_name: supplier_name || contract.supplier_name,
      contract_value: contract_value !== undefined ? contract_value : contract.contract_value,
      currency: currency || contract.currency,
      start_date: start_date || contract.start_date,
      end_date: end_date || contract.end_date,
      status: status || contract.status,
      notes: notes !== undefined ? notes : contract.notes,
    });

    res.json({
      success: true,
      message: 'Контракт обновлен успешно',
      data: { contract },
    });
  } catch (error) {
    console.error('Ошибка обновления контракта:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении контракта',
    });
  }
};

// Одобрение контракта
const approveContract = async (req, res) => {
  try {
    const contract = req.contract; // Из middleware

    await contract.update({
      status: 'active',
      approved_by: req.user.id,
      approval_date: new Date(),
    });

    res.json({
      success: true,
      message: 'Контракт одобрен успешно',
      data: { contract },
    });
  } catch (error) {
    console.error('Ошибка одобрения контракта:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при одобрении контракта',
    });
  }
};

// Удаление контракта
const deleteContract = async (req, res) => {
  try {
    const contract = req.contract; // Из middleware

    // Проверить, есть ли связанные документы
    const documentsCount = await Document.count({
      where: { contract_id: contract.id },
    });

    if (documentsCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Нельзя удалить контракт с прикрепленными документами',
      });
    }

    await contract.destroy();

    res.json({
      success: true,
      message: 'Контракт удален успешно',
    });
  } catch (error) {
    console.error('Ошибка удаления контракта:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении контракта',
    });
  }
};

module.exports = {
  getContracts,
  getContractById,
  createContract,
  updateContract,
  approveContract,
  deleteContract,
  validateContract,
};

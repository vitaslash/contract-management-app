const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Middleware для аутентификации JWT токена
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Токен доступа отсутствует',
      });
    }

    // Проверка токена
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Получение пользователя из базы данных
    const user = await User.findByPk(decoded.userId, {
      include: [{
        model: require('../models').Department,
        as: 'department',
        attributes: ['id', 'name', 'code'],
      }],
    });

    if (!user || !user.active) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден или заблокирован',
      });
    }

    // Добавление пользователя в запрос
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Токен истек',
      });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Недействительный токен',
      });
    } else {
      console.error('Ошибка аутентификации:', error);
      return res.status(500).json({
        success: false,
        message: 'Ошибка сервера при аутентификации',
      });
    }
  }
};

// Middleware для проверки роли администратора
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Требуются права администратора',
    });
  }
  next();
};

// Middleware для проверки роли менеджера контрактов или администратора
const requireContractManager = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'contract_manager') {
    return res.status(403).json({
      success: false,
      message: 'Требуются права менеджера контрактов',
    });
  }
  next();
};

// Middleware для проверки принадлежности к департаменту или прав администратора
const requireDepartmentAccess = (departmentIdField = 'department_id') => {
  return (req, res, next) => {
    const departmentId = req.params[departmentIdField] || req.body[departmentIdField] || req.query[departmentIdField];

    if (req.user.role === 'admin' || req.user.role === 'contract_manager') {
      return next();
    }

    if (!req.user.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Пользователь не принадлежит к департаменту',
      });
    }

    if (req.user.department_id !== parseInt(departmentId, 10)) {
      return res.status(403).json({
        success: false,
        message: 'Доступ запрещен: контракт не принадлежит вашему департаменту',
      });
    }

    next();
  };
};

// Middleware для проверки доступа к контракту
const requireContractAccess = async (req, res, next) => {
  try {
    const contractId = req.params.contractId || req.params.id;

    if (!contractId) {
      return res.status(400).json({
        success: false,
        message: 'ID контракта не указан',
      });
    }

    const { Contract } = require('../models');
    const contract = await Contract.findByPk(contractId);

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Контракт не найден',
      });
    }

    // Админы и менеджеры контрактов имеют доступ ко всем контрактам
    if (req.user.role === 'admin' || req.user.role === 'contract_manager') {
      req.contract = contract;
      return next();
    }

    // Пользователи департаментов видят только контракты своего департамента
    if (!req.user.department_id || req.user.department_id !== contract.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Доступ запрещен: контракт не принадлежит вашему департаменту',
      });
    }

    req.contract = contract;
    next();
  } catch (error) {
    console.error('Ошибка проверки доступа к контракту:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при проверке доступа',
    });
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireContractManager,
  requireDepartmentAccess,
  requireContractAccess,
};

const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { User, Department } = require('../models');

// Генерация JWT токена
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Валидация входных данных
const validateLogin = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Имя пользователя обязательно')
    .isLength({ min: 3, max: 50 })
    .withMessage('Имя пользователя должно содержать от 3 до 50 символов'),
  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),
];

const validateRegister = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Имя пользователя обязательно')
    .isLength({ min: 3, max: 50 })
    .withMessage('Имя пользователя должно содержать от 3 до 50 символов')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Имя пользователя может содержать только буквы, цифры и подчеркивание'),
  body('email')
    .isEmail()
    .withMessage('Введите корректный email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),
  body('first_name')
    .trim()
    .notEmpty()
    .withMessage('Имя обязательно')
    .isLength({ min: 1, max: 50 })
    .withMessage('Имя должно содержать от 1 до 50 символов'),
  body('last_name')
    .trim()
    .notEmpty()
    .withMessage('Фамилия обязательна')
    .isLength({ min: 1, max: 50 })
    .withMessage('Фамилия должна содержать от 1 до 50 символов'),
  body('department_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('ID департамента должен быть положительным числом'),
];

// Контроллер входа в систему
const login = async (req, res) => {
  try {
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Request body:', req.body);

    const errors = validationResult(req);
    console.log('Validation errors:', errors.array());

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ошибка валидации',
        errors: errors.array(),
      });
    }

    const { username, password } = req.body;
    console.log('Login attempt for username:', username);

    // Поиск пользователя
    const user = await User.findOne({
      where: { username, active: true },
      include: [{
        model: Department,
        as: 'department',
        attributes: ['id', 'name', 'code'],
      }],
    });

    console.log('User found:', user ? `ID ${user.id}, Role: ${user.role}` : 'NOT FOUND');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Неверное имя пользователя или пароль',
      });
    }

    // Проверка пароля
    console.log('Checking password...');
    const isValidPassword = await user.validatePassword(password);
    console.log('Password valid:', isValidPassword);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Неверное имя пользователя или пароль',
      });
    }

    // Генерация токена
    const token = generateToken(user.id);
    console.log('Token generated successfully');

    res.json({
      success: true,
      message: 'Вход выполнен успешно',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          department: user.department,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при входе в систему',
    });
  }
};

// Контроллер регистрации нового пользователя
const register = async (req, res) => {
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
      username,
      email,
      password,
      first_name,
      last_name,
      department_id,
      role = 'department_user',
    } = req.body;

    // Проверка существования пользователя
    const existingUser = await User.findOne({
      where: { username },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким именем уже существует',
      });
    }

    // Проверка email
    const existingEmail = await User.findOne({
      where: { email },
    });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким email уже существует',
      });
    }

    // Проверка департамента, если указан
    if (department_id) {
      const department = await Department.findByPk(department_id);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: 'Указанный департамент не найден',
        });
      }
    }

    // Создание пользователя
    const user = await User.create({
      username,
      email,
      password,
      first_name,
      last_name,
      department_id,
      role,
    });

    // Получение созданного пользователя с департаментом
    const userWithDepartment = await User.findByPk(user.id, {
      include: [{
        model: Department,
        as: 'department',
        attributes: ['id', 'name', 'code'],
      }],
    });

    // Генерация токена
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: 'Пользователь зарегистрирован успешно',
      data: {
        user: {
          id: userWithDepartment.id,
          username: userWithDepartment.username,
          email: userWithDepartment.email,
          first_name: userWithDepartment.first_name,
          last_name: userWithDepartment.last_name,
          role: userWithDepartment.role,
          department: userWithDepartment.department,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при регистрации',
    });
  }
};

// Контроллер получения профиля текущего пользователя
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Department,
        as: 'department',
        attributes: ['id', 'name', 'code', 'description'],
      }],
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          department: user.department,
          active: user.active,
          created_at: user.created_at,
          updated_at: user.updated_at,
        },
      },
    });
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении профиля',
    });
  }
};

// Контроллер обновления профиля
const updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, email } = req.body;
    const user = req.user;

    // Проверка email на уникальность
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({
        where: { email },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: 'Пользователь с таким email уже существует',
        });
      }
    }

    // Обновление данных
    await user.update({
      first_name: first_name || user.first_name,
      last_name: last_name || user.last_name,
      email: email || user.email,
    });

    res.json({
      success: true,
      message: 'Профиль обновлен успешно',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error('Ошибка обновления профиля:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении профиля',
    });
  }
};

module.exports = {
  login,
  register,
  getProfile,
  updateProfile,
  validateLogin,
  validateRegister,
};

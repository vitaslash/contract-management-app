const express = require('express');
const router = express.Router();
const {
  login,
  register,
  getProfile,
  updateProfile,
  validateLogin,
  validateRegister,
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Маршрут для входа в систему
router.post('/login', validateLogin, login);

// Маршрут для регистрации нового пользователя
router.post('/register', validateRegister, register);

// Защищенные маршруты (требуют аутентификации)

// Получение профиля текущего пользователя
router.get('/profile', authenticateToken, getProfile);

// Обновление профиля текущего пользователя
router.put('/profile', authenticateToken, updateProfile);

// Проверка токена (для клиентских приложений)
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Токен действителен',
    data: {
      user: {
        id: req.user.id,
        username: req.user.username,
        role: req.user.role,
        department: req.user.department,
      },
    },
  });
});

module.exports = router;

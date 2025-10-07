const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Импорт конфигурации базы данных и инициализации
const { sequelize, testConnection } = require('./config/database');
const { initDatabase } = require('./models');

// Импорт маршрутов
const authRoutes = require('./routes/auth');
const contractRoutes = require('./routes/contracts');
const documentRoutes = require('./routes/documents');
const departmentRoutes = require('./routes/departments');

// Создание Express приложения
const app = express();

// Настройка безопасности с Helmet
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      scriptSrcAttr: ["'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Настройка CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL || false
    : true, // Разрешить все origins в разработке
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Логирование запросов
app.use(morgan('combined'));

// Парсинг JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Статические файлы для загруженных документов
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Статические файлы для клиентского приложения (будет добавлено позже)
app.use(express.static(path.join(__dirname, 'client/build')));

// Подключение маршрутов API
app.use('/api/auth', authRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/departments', departmentRoutes);

// Маршрут для проверки здоровья сервера
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Сервер работает',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Создание директории public если не существует
const fs = require('fs');
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Catch-all маршрут для SPA (Single Page Application) - для клиентского приложения
app.get('*', (req, res) => {
  // Для разработки возвращаем простую HTML страницу
  if (process.env.NODE_ENV === 'development' || req.accepts('html')) {
    const testPage = path.join(__dirname, 'public', 'test.html');
    if (fs.existsSync(testPage)) {
      return res.sendFile(testPage);
    }
  }
  res.status(404).json({ success: false, message: 'Not found' });
});

// Обработка ошибок загрузки файлов
app.use((error, req, res, next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Размер файла превышает допустимый предел',
    });
  }

  if (error.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      message: 'Ошибка загрузки файла',
      error: error.message,
    });
  }

  console.error('Необработанная ошибка:', error);
  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера',
  });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Глобальная ошибка:', err);

  // Обработка ошибок Sequelize
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации данных',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message,
      })),
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Нарушение уникальности данных',
      error: err.message,
    });
  }

  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера',
  });
});

// 404 обработчик для API маршрутов
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API маршрут не найден',
  });
});

// Функция запуска сервера
const startServer = async () => {
  try {
    // Тестирование подключения к базе данных
    await testConnection();

    // Инициализация и синхронизация моделей
    await initDatabase();

    // Запуск сервера
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log(`🚀 Сервер запущен на порту ${PORT}`);
      console.log(`📊 Среда: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API доступно по адресу: http://localhost:${PORT}/api`);
      if (process.env.NODE_ENV === 'development') {
        console.log(`📁 Загруженные файлы доступны по адресу: http://localhost:${PORT}/uploads`);
      }
    });
  } catch (error) {
    console.error('❌ Ошибка запуска сервера:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Получен сигнал SIGINT. Завершение работы...');
  try {
    await sequelize.close();
    console.log('✅ Подключение к базе данных закрыто');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при закрытии подключения к БД:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Получен сигнал SIGTERM. Завершение работы...');
  try {
    await sequelize.close();
    console.log('✅ Подключение к базе данных закрыто');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при закрытии подключения к БД:', error);
    process.exit(1);
  }
});

// Запуск сервера
if (require.main === module) {
  startServer();
}

module.exports = app;

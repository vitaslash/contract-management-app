# Система управления контрактами

Приложение для структурированного размещения контрактов с поставщиками с организацией доступа по подразделениям организации.

## Функциональность

### Основные возможности
- ✅ Аутентификация пользователей с ролевой моделью
- ✅ Управление структурными подразделениями (департаментами)
- ✅ Создание и управление контрактами
- ✅ Загрузка комплектов документации
- ✅ Контроль доступа - пользователи видят только контракты своего департамента
- ✅ API с полной REST архитектурой

### Роли пользователей
- **Администратор** - полный доступ ко всем функциям
- **Менеджер контрактов** - управление контрактам всех департаментов
- **Пользователь департамента** - доступ только к контрактам своего департамента

## Установка и запуск

### Backend

```bash
# Установка зависимостей
npm install

# Инициализация базы данных с тестовыми данными
npm run seed

# Запуск сервера в режиме разработки
npm run dev

# Запуск сервера в продакшене
npm start
```

Сервер запускается на `http://localhost:3001`

### Frontend
```bash
# Создание React приложения
npx create-react-app client
cd client
npm install axios react-router-dom

# Запуск frontend и backend одновременно
npm run dev:full
```

## Тестовые учетные записи

После выполнения `npm run seed` создаются следующие тестовые пользователи:

### Администратор
- **Логин:** admin
- **Пароль:** password123
- **Email:** admin@company.com

### Менеджер контрактов
- **Логин:** manager1
- **Пароль:** password123
- **Email:** manager1@company.com

### Пользователи департаментов
- **user_purc1** - Отдел закупок (PURC)
- **user_legal1** - Юридический отдел (LEGAL)
- **user_fin1** - Финансовый отдел (FIN)
- **user_it1** - IT отдел (IT)
- **Пароль для всех:** password123

## API Endpoints

### Аутентификация
```
POST /api/auth/login          - Вход в систему
POST /api/auth/register       - Регистрация пользователя
GET  /api/auth/profile        - Получение профиля
PUT  /api/auth/profile        - Обновление профиля
GET  /api/auth/verify         - Проверка токена
```

### Контракты
```
GET    /api/contracts         - Получение списка контрактов (с фильтрами)
GET    /api/contracts/:id     - Получение контракта по ID
POST   /api/contracts         - Создание нового контракта
PUT    /api/contracts/:id     - Обновление контракта
PATCH  /api/contracts/:id/approve - Одобрение контракта
DELETE /api/contracts/:id     - Удаление контракта
```

### Документы
```
POST   /api/documents/upload         - Загрузка документа
GET    /api/documents/contract/:id   - Документы контракта
GET    /api/documents/download/:id   - Скачивание документа
GET    /api/documents/:id            - Информация о документе
DELETE /api/documents/:id            - Удаление документа
```

## Архитектура приложения

### Backend Stack
- **Node.js** + **Express.js** - веб-фреймворк
- **Sequelize** + **SQLite** - ORM и база данных
- **JWT** - аутентификация
- **bcryptjs** - хэширование паролей
- **multer** - загрузка файлов
- **express-validator** - валидация данных

### Модели данных

#### Department (Подразделение)
- name: Название
- code: Код подразделения
- description: Описание
- active: Статус активности

#### User (Пользователь)
- username: Логин
- email: Email
- password: Хэшированный пароль
- first_name, last_name: ФИО
- role: Роль пользователя
- department_id: Ссылка на департамент
- active: Статус активности

#### Contract (Контракт)
- contract_number: Номер контракта
- title: Название
- supplier_name: Поставщик
- department_id: Департамент
- contract_value: Стоимость
- start_date, end_date: Сроки
- status: Статус
- created_by: Создатель
- approved_by: Одобривший

#### Document (Документ)
- original_name: Исходное имя файла
- filename: Сохраненное имя файла
- mime_type: Тип файла
- path: Путь к файлу
- size: Размер
- document_type: Тип документа
- contract_id: Ссылка на контракт
- uploaded_by: Загрузивший пользователь

## Структура проекта
```
contract-management-app/
├── config/           # Конфигурация базы данных
├── controllers/      # Контроллеры API
├── middleware/       # Промежуточное ПО (аутентификация)
├── models/          # Модели данных Sequelize
├── routes/          # Маршруты API
├── uploads/         # Загруженные файлы
├── client/          # (Будущий) React frontend
├── .env             # Переменные окружения
├── server.js        # Главный файл сервера
├── seed.js          # Инициализация тестовых данных
└── package.json     # Зависимости
```

## Безопасность
- JWT токены для аутентификации
- Ролевая модель доступа
- Контроль доступа по департаментам
- Хэширование паролей bcrypt
- Валидация входных данных
- CORS защита
- Helmet для HTTP заголовков

## Конфигурация

Основные настройки в файле `.env`:
```env
PORT=3001
NODE_ENV=development
DB_NAME=contract_management.db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
```

## Разработка

### Добавление новых функций
1. Создать контроллер в `/controllers`
2. Добавить маршруты в `/routes`
3. Подключить маршруты в `server.js`
4. Обновить документацию

### Мigrations
При изменении моделей данных:
```bash
# Синхронизация с базой (для разработки)
npm run seed
```

## Лицензия
ISC License

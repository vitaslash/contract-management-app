const { Department, User } = require('./models');
const { sequelize } = require('./config/database');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    console.log('🌱 Начинаем инициализацию базы данных...');

    // Синхронизация моделей
    await sequelize.sync({ force: true });
    console.log('✅ Модели синхронизированы с базой данных');

    // Создание тестовых департаментов
    const departments = await Promise.all([
      Department.create({
        name: 'Отдел закупок',
        code: 'PURC',
        description: 'Отдел, ответственный за закупки и контракты',
      }),
      Department.create({
        name: 'Юридический отдел',
        code: 'LEGAL',
        description: 'Юридическое сопровождение контрактов',
      }),
      Department.create({
        name: 'Финансовый отдел',
        code: 'FIN',
        description: 'Финансовый контроль и учет контрактов',
      }),
      Department.create({
        name: 'IT отдел',
        code: 'IT',
        description: 'Информационные технологии и программное обеспечение',
      }),
    ]);

    console.log('✅ Создано', departments.length, 'департаментов');

    // Создание тестовых пользователей
    const users = await Promise.all([
      // Администратор
      User.create({
        username: 'admin',
        email: 'admin@company.com',
        password: 'password123', // Позволим хуку beforeCreate обработать хэширование
        first_name: 'Администратор',
        last_name: 'Системы',
        role: 'admin',
        department_id: null,
        active: true,
      }),
      // Менеджеры контрактов
      User.create({
        username: 'manager1',
        email: 'manager1@company.com',
        password: 'password123',
        first_name: 'Мария',
        last_name: 'Иванова',
        role: 'contract_manager',
        department_id: null,
        active: true,
      }),
      // Пользователи отделов
      User.create({
        username: 'user_purc1',
        email: 'user1@purc.company.com',
        password: 'password123',
        first_name: 'Алексей',
        last_name: 'Петров',
        role: 'department_user',
        department_id: departments[0].id, // PURC
        active: true,
      }),
      User.create({
        username: 'user_legal1',
        email: 'user1@legal.company.com',
        password: 'password123',
        first_name: 'Елена',
        last_name: 'Сидорова',
        role: 'department_user',
        department_id: departments[1].id, // LEGAL
        active: true,
      }),
      User.create({
        username: 'user_fin1',
        email: 'user1@fin.company.com',
        password: 'password123',
        first_name: 'Дмитрий',
        last_name: 'Кузнецов',
        role: 'department_user',
        department_id: departments[2].id, // FIN
        active: true,
      }),
      User.create({
        username: 'user_it1',
        email: 'user1@it.company.com',
        password: 'password123',
        first_name: 'Ольга',
        last_name: 'Васильева',
        role: 'department_user',
        department_id: departments[3].id, // IT
        active: true,
      }),
    ]);

    console.log('✅ Создано', users.length, 'пользователей');

    // Вывод информации для входа
    console.log('\n🔑 Тестовые учетные записи:');
    console.log('Администратор:');
    console.log('  Логин: admin');
    console.log('  Пароль: password123');
    console.log('  Email: admin@company.com');
    console.log('\nМенеджер контрактов:');
    console.log('  Логин: manager1');
    console.log('  Пароль: password123');
    console.log('  Email: manager1@company.com');
    console.log('\nПользователи отделов:');
    console.log('  user_purc1/password123 (Отдел закупок)');
    console.log('  user_legal1/password123 (Юридический отдел)');
    console.log('  user_fin1/password123 (Финансовый отдел)');
    console.log('  user_it1/password123 (IT отдел)');

    console.log('\n🎉 Инициализация базы данных завершена успешно!');
    console.log('📊 Созданы:', departments.length, 'департаментов,', users.length, 'пользователей');

  } catch (error) {
    console.error('❌ Ошибка инициализации базы данных:', error);
    throw error;
  }
};

// Запуск seeding только при прямом вызове файла
if (require.main === module) {
  seedDatabase()
    .catch((error) => {
      console.error('❌ Ошибка выполнения seeding:', error);
      process.exit(1);
    })
    .finally(() => {
      sequelize.close();
    });
}

module.exports = seedDatabase;

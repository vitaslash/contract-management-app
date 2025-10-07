const { Department } = require('../models');

// Получение списка всех департаментов
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.findAll({
      attributes: ['id', 'name', 'code', 'description', 'created_at'],
      order: [['name', 'ASC']],
    });

    res.json({
      success: true,
      data: {
        departments,
        count: departments.length,
      },
    });
  } catch (error) {
    console.error('Ошибка получения департаментов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении департаментов',
    });
  }
};

// Получение департамента по ID
const getDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findByPk(id, {
      attributes: ['id', 'name', 'code', 'description', 'created_at', 'updated_at'],
    });

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Департамент не найден',
      });
    }

    res.json({
      success: true,
      data: { department },
    });
  } catch (error) {
    console.error('Ошибка получения департамента:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении департамента',
    });
  }
};

module.exports = {
  getDepartments,
  getDepartment,
};

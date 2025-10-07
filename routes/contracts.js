const express = require('express');
const router = express.Router();
const {
  getContracts,
  getContractById,
  createContract,
  updateContract,
  approveContract,
  deleteContract,
  validateContract,
} = require('../controllers/contractController');
const {
  authenticateToken,
  requireContractManager,
  requireContractAccess,
} = require('../middleware/auth');

// Все маршруты контрактов требуют аутентификации
router.use(authenticateToken);

// Получение списка контрактов с фильтрами (доступно всем аутентифицированным пользователям)
router.get('/', getContracts);

// Получение конкретного контракта по ID
router.get('/:id', requireContractAccess, getContractById);

// Создание нового контракта (доступно менеджерам контрактов и админам)
router.post('/', requireContractManager, validateContract, createContract);

// Обновление контракта (доступно только менеджерам контрактов и админам)
router.put('/:id', requireContractManager, requireContractAccess, validateContract, updateContract);

// Одобрение контракта (доступно только менеджерам контрактов и админам)
router.patch('/:id/approve', requireContractManager, requireContractAccess, approveContract);

// Удаление контракта (доступно только админам и менеджерам контрактов)
router.delete('/:id', requireContractManager, requireContractAccess, deleteContract);

module.exports = router;

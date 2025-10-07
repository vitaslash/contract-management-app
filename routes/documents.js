const express = require('express');
const router = express.Router();
const {
  upload,
  uploadDocument,
  getContractDocuments,
  downloadDocument,
  getDocumentInfo,
  deleteDocument,
  validateDocument,
} = require('../controllers/documentController');
const {
  authenticateToken,
  requireContractAccess,
} = require('../middleware/auth');

// Все маршруты документов требуют аутентификации
router.use(authenticateToken);

// Загрузка документа для контракта
router.post('/upload',
  upload.single('document'),
  requireContractAccess,
  validateDocument,
  uploadDocument
);

// Получение списка документов контракта
router.get('/contract/:contractId', requireContractAccess, getContractDocuments);

// Скачивание документа по ID
router.get('/download/:id', downloadDocument);

// Получение информации о документе
router.get('/:id', getDocumentInfo);

// Удаление документа
router.delete('/:id', deleteDocument);

module.exports = router;

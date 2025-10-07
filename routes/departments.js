const express = require('express');
const router = express.Router();
const { getDepartments, getDepartment } = require('../controllers/departmentController');

// Публичные маршруты (не требуют авторизации)
router.get('/', getDepartments);
router.get('/:id', getDepartment);

module.exports = router;

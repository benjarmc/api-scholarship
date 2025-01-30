const express = require('express');
const studentController = require('../controllers/studentController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.put('/:studentId', authMiddleware, studentController.update);

router.get('', authMiddleware, studentController.getCount);

router.post('/search', authMiddleware, studentController.searchStudents);

module.exports = router;
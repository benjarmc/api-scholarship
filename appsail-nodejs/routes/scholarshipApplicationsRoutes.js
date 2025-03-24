const express = require('express');
const scholarshipApplicationsController = require('../controllers/scholarshipApplicationsController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('', authMiddleware, scholarshipApplicationsController.create);

router.get('/:studentId', authMiddleware, scholarshipApplicationsController.getByStudentId);

router.post('/validate', authMiddleware, scholarshipApplicationsController.validate)

module.exports = router;
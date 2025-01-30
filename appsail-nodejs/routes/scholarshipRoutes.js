const express = require('express');
const scholarshipController = require('../controllers/scholarshipController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('', authMiddleware, scholarshipController.create);

router.get('', authMiddleware, scholarshipController.getCount);

router.put('/:scholarshipId', authMiddleware, scholarshipController.update);

router.get('/:scholarshipId', authMiddleware, scholarshipController.getById);

router.get('/school/:schoolId', authMiddleware, scholarshipController.getBySchoolId);

router.post('/search', authMiddleware, scholarshipController.search)

module.exports = router;
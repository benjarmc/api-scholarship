const express = require('express');
const scholarshipController = require('../controllers/scholarshipController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('', authMiddleware, scholarshipController.create);

router.put('/:scholarshipId', authMiddleware, scholarshipController.update);

router.get('/:scholarshipId', authMiddleware, scholarshipController.getById);

router.get('/school/:schoolId', authMiddleware, scholarshipController.getBySchoolId);



module.exports = router;
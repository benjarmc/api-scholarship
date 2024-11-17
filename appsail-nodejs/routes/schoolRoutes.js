const express = require('express');
const schoolController = require('../controllers/schoolController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.put('/:schoolId', authMiddleware, schoolController.update);

module.exports = router;
const express = require('express');
const studentController = require('../controllers/studentController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.put('/:userId', authMiddleware, studentController.update);

module.exports = router;
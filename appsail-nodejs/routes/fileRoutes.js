const express = require('express');
const fileController = require('../controllers/fileController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/:schoolId', authMiddleware, fileController.getBySchoolId);

router.get('/download/:fileId', authMiddleware, fileController.getFile);


router.post('/:schoolId/:paymentId', authMiddleware, fileController.createFile)

module.exports = router;
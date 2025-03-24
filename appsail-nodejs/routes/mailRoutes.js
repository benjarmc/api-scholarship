const express = require('express');
const mailController = require('../controllers/mailController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/support', authMiddleware, mailController.sendSupport);

router.post('/send-code', mailController.sendCode);



module.exports = router;
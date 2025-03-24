const express = require('express');
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/pay/:schoolId', authMiddleware, paymentController.pay);





module.exports = router;
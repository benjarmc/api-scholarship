const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/signup', authController.signUp);

router.post('/signin', authController.signIn);

router.post('/validate', authController.validateUser);

router.post('/change-pass', authController.changePassword);

router.get('/test', authController.test)


module.exports = router;
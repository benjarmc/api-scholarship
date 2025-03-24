const express = require("express");
const multer = require('multer');
const userController = require('../controllers/userController');

const upload = multer();

const router = express.Router();


router.get('', userController.getUsers);

router.get('/:id', userController.getUserById);

router.put('/:id', userController.update)

router.put('/profile-image/:id', upload.single('file'), userController.saveProfileImage)

router.get('/image/:id', userController.searchImage)

module.exports = router;
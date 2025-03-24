const express = require("express");
const multer = require('multer');
const syncController = require('../controllers/syncController');

const upload = multer();

const router = express.Router();


router.post('/schools', upload.single('file'), syncController.createSchools)

router.post('/students', upload.single('file'), syncController.createStudents)

router.post('/scholarships', upload.single('file'), syncController.createScholarships)



module.exports = router;
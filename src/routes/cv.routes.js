'use strict';
const { Router } = require('express');
const { genererCV } = require('../controllers/cv.controller');
const { validerCV } = require('../validators/cv.validator');

const router = Router();
router.post('/cv', validerCV, genererCV);

module.exports = router;

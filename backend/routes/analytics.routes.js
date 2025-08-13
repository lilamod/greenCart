
const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const ctrl = require('../controllers/analytics.controller.js')

router.use(auth)

router.get("/summary",  ctrl.summary);
module.exports = router;

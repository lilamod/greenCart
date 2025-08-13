const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const ctrl = require('../controllers/driversController')

router.use(auth)
router.get('/', ctrl.listDrivers)
router.post('/', ctrl.createDriver)
// router.get('/:id', ctrl.get)
router.put('/:id', ctrl.updateDriver)
router.delete('/:id', ctrl.deleteDriver)
router.post('/upload', ctrl.uploadMiddleware, ctrl.uploadCSV);

module.exports = router

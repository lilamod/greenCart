const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const ctrl = require('../controllers/routesController')
router.use(auth)
router.get('/', ctrl.listRoutes)
router.post('/', ctrl.createRoute)
// router.get('/:id', ctrl.get)
router.put('/:id', ctrl.updateRoute)
router.delete('/:id', ctrl.deleteRoute)
router.post('/upload', ctrl.uploadMiddleware, ctrl.uploadCSV);

module.exports = router

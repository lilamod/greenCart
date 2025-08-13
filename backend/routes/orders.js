const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const ctrl = require('../controllers/ordersController')
router.use(auth)
router.get('/', ctrl.listOrders)
router.post('/', ctrl.createOrder)
// router.get('/:id', ctrl.get)
router.put('/:id', ctrl.updateOrder)
router.delete('/:id', ctrl.deleteOrder)
router.post('/upload', ctrl.uploadMiddleware, ctrl.uploadCSV);

module.exports = router
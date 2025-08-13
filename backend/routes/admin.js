const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Driver = require('../models/Driver')
const RouteModel = require('../models/Route')
const Order = require('../models/Order')
const bcrypt = require('bcrypt')

// load sample data endpoint
router.post('/load-sample', async (req,res,next)=>{
  try{
    const { drivers, routes, orders } = req.body
    if(drivers && drivers.length) await Driver.insertMany(drivers)
    if(routes && routes.length) await RouteModel.insertMany(routes)
    if(orders && orders.length) await Order.insertMany(orders)
    // create default manager if none
    const adminCount = await User.countDocuments()
    if(adminCount === 0){
      const hash = await bcrypt.hash('password',10)
      await User.create({ email: 'admin@purple.com', passwordHash: hash })
    }
    res.json({ ok: true })
  }catch(e){next(e)}
})

module.exports = router

require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const driversRoutes = require('./routes/drivers')
const routesRoutes = require('./routes/routes')
const ordersRoutes = require('./routes/orders')
const simRoutes = require("./routes/simulation.js");
const analyticsRoutes = require ("./routes/analytics.routes.js");
const adminRoutes = require('./routes/admin')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/drivers', driversRoutes)
app.use('/api/routes', routesRoutes)
app.use('/api/orders', ordersRoutes)
app.use("/api/sim", simRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use('/api/admin', adminRoutes)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

const PORT = process.env.PORT || 4000
mongoose.connect(process.env.MONGO_URI)
  .then(()=>{
    console.log('Connected to MongoDB')
    app.listen(PORT, ()=>console.log('Server listening on', PORT))
  })
  .catch(err=>{ console.error('Mongo error', err) })

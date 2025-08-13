const Driver = require('../models/Driver')
const Route = require('../models/Route')
const Order = require('../models/Order')

// Company rules implemented here
// inputs: { numDrivers, startTime: 'HH:MM', maxHoursPerDriver }
async function runSimulation({ numDrivers, startTime, maxHoursPerDriver }){
  if(numDrivers == null || startTime == null || maxHoursPerDriver == null) throw { status:400, message: 'missing simulation params' }
  if(numDrivers <= 0) throw { status:400, message: 'numDrivers must be > 0' }
  if(maxHoursPerDriver <=0) throw { status:400, message: 'maxHoursPerDriver must be > 0' }

  const drivers = await Driver.find().limit(numDrivers)
  const orders = await Order.find().populate('assignedRoute')

  const usedDrivers = drivers.slice(0, Math.min(numDrivers, drivers.length))

  const results = {
    totalDeliveries: orders.length,
    onTimeDeliveries: 0,
    totalFuelCost: 0,
    totalPenalties: 0,
    totalBonuses: 0,
    totalProfit: 0,
    perOrder: []
  }

  // parse startTime 'HH:MM'
  const parts = String(startTime).split(':')
  const h = Number(parts[0] || 0)
  const m = Number(parts[1] || 0)
  const startDate = new Date()
  startDate.setHours(h, m, 0, 0)

  for(let i=0;i<orders.length;i++){
    const order = orders[i]
    const route = order.assignedRoute
    if(!route){
      continue
    }
    const driver = usedDrivers.length ? usedDrivers[i % usedDrivers.length] : null

    // base minutes
    let baseMinutes = route.baseTimeMinutes

    // driver fatigue: if driver worked >8 hours yesterday (first element of past7DaysHours) -> +30% time
    const workedYesterday = driver && driver.past7DaysHours && driver.past7DaysHours.length>0 ? driver.past7DaysHours[0] : 0
    if(workedYesterday > 8) baseMinutes *= 1.3

    // actual delivery time = start + baseMinutes (we don't simulate travel order sequencing)
    const deliveryTime = new Date(startDate.getTime() + baseMinutes*60000)

    // late if baseMinutes > (route.baseTimeMinutes + 10)
    const isLate = baseMinutes > (route.baseTimeMinutes + 10)

    // penalty
    let penalty = 0
    if(isLate) penalty = 50

    // fuel cost
    let fuelPerKm = 5
    if(route.trafficLevel === 'High') fuelPerKm += 2
    const fuelCost = fuelPerKm * route.distanceKm

    // bonus if valueRs > 1000 and delivered on time
    let bonus = 0
    if(order.valueRs > 1000 && !isLate) bonus = order.valueRs * 0.10

    // profit
    const profit = order.valueRs + bonus - penalty - fuelCost

    results.perOrder.push({ orderId: order.orderId, isLate, penalty, fuelCost, bonus, profit })

    results.totalFuelCost += fuelCost
    results.totalPenalties += penalty
    results.totalBonuses += bonus
    results.totalProfit += profit
    if(!isLate) results.onTimeDeliveries += 1
  }

  results.efficiency = results.totalDeliveries === 0 ? 0 : (results.onTimeDeliveries / results.totalDeliveries) * 100

  return results
}

module.exports = { runSimulation }

const  Driver = require("../models/Driver.js");
const  Route = require("../models/Route.js");
const Order = require("../models/Order.js");
const SimulationResult = require("../models/SimulationResult.js");

const toMinutes = (hhmm) => {
  const [H, M] = hhmm.split(":").map(Number);
  return H * 60 + M;
};

exports.runSimulation = async (req, res) => {
  try {
    const { availableDrivers, startTime, maxHoursPerDriver } = req.body;
    if (
      availableDrivers == null || availableDrivers < 1 ||
      !/^\d{2}:\d{2}$/.test(startTime || "") ||
      maxHoursPerDriver == null || maxHoursPerDriver <= 0
    ) {
      return res.status(400).json({ message: "Invalid parameters" });
    }

    const drivers = await Driver.find().limit(availableDrivers);
    if (drivers.length < availableDrivers)
      return res.status(400).json({ message: "Not enough drivers in DB" });

    const routes = await Route.find();
    const routeMap = new Map(routes.map(r => [r.route_id, r]));
    const orders = await Order.find();

    // Allocate orders round-robin to drivers; compute KPIs using rules.
    let totalProfit = 0;
    let onTime = 0, late = 0;
    const fuelBreakdown = { Low: 0, Medium: 0, High: 0 };
    const startMin = toMinutes(startTime);

    orders.forEach((o, idx) => {
      const r = routeMap.get(o.route_id);
      if (!r) return;

      // Base route time (minutes). Fatigue rule example (if previous day >8h, +30% time)
      const someDriver = drivers[idx % drivers.length];
      const workedYesterday = someDriver.past_week_hours.at(-1) || 0;
      const fatigueFactor = workedYesterday > 8 ? 1.3 : 1.0;

      const baseTime = r.base_time_min * fatigueFactor;
      const deliveredMin = toMinutes(o.delivery_time);
      const actualArrival = startMin + deliveredMin;

      // Late if > base + 10min
      const lateThreshold = startMin + baseTime + 10;
      const isLate = actualArrival > lateThreshold;

      // Fuel cost
      const baseFuel = 5 * r.distance_km;
      const surcharge = r.traffic_level === "High" ? 2 * r.distance_km : 0;
      const fuelCost = baseFuel + surcharge;
      fuelBreakdown[r.traffic_level] += fuelCost;

      // Profit
      const penalty = isLate ? 50 : 0;
      const bonus = !isLate && o.value_rs > 1000 ? o.value_rs * 0.10 : 0;
      const orderProfit = o.value_rs + bonus - penalty - fuelCost;

      totalProfit += orderProfit;
      isLate ? late++ : onTime++;
    });

    const efficiency = orders.length ? (onTime / orders.length) * 100 : 0;

    const saved = await SimulationResult.create({
      inputs: { availableDrivers, startTime, maxHoursPerDriver },
      KPIs: {
        totalProfit: Math.round(totalProfit),
        efficiency: Math.round(efficiency),
        onTime,
        late,
        fuelCostByTraffic: {
          Low: Math.round(fuelBreakdown.Low),
          Medium: Math.round(fuelBreakdown.Medium),
          High: Math.round(fuelBreakdown.High)
        }
      },
      ordersProcessed: orders.length
    });

    res.json(saved);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.history = async (_req, res) => {
  const data = await SimulationResult.find().sort({ createdAt: -1 }).limit(20);
  res.json(data);
};

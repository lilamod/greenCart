
const SimulationResult = require("../models/SimulationResult")

exports.summary = async (_req, res) => {
  const latest = await SimulationResult.findOne().sort({ createdAt: -1 });
  if (!latest) return res.json({
    totalProfit: 0, efficiency: 0, onTime: 0, late: 0,
    fuelCostByTraffic: { Low: 0, Medium: 0, High: 0 }
  });
  res.json(latest.KPIs);
};
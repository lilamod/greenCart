const mongoose = require('mongoose')
const Schema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  input: Object,
  results: Object
})
module.exports = mongoose.model('SimulationResult', Schema)

const express = require('express')
const router = express.Router();
const auth = require('../middleware/auth')
const ctrl = require("../controllers/sim.controller.js");

router.post("/run", auth, ctrl.runSimulation);
router.get("/history", auth, ctrl.history);
module.exports = router;

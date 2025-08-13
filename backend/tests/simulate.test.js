const { runSimulation } = require('../src/utils/simulate')

test('runSimulation throws on invalid inputs', async ()=>{
  await expect(runSimulation({ numDrivers: 0, startTime: '09:00', maxHoursPerDriver: 8 })).rejects.toMatchObject({ status: 400 })
})

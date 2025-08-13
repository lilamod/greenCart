import React, {useEffect, useState} from 'react'
import api from '../api/api'
import KPI from '../components/KPI'
import ChartOnTimeLate from '../components/ChartOnTimeLate'

export default function Dashboard(){
  const [kpis, setKpis] = useState(null)
  useEffect(()=>{
    api.simulation.history().then(r=>{
      const items = r.data || []
      setKpis(items[0]?.results || null)
    }).catch(()=>{})
  },[])

  if(!kpis) return <div className="empty">No simulation results yet. Run a simulation.</div>

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="kpi-row">
        <KPI title="Total Profit" value={`₹ ${kpis.totalProfit.toFixed(2)}`} />
        <KPI title="Efficiency" value={`${kpis.efficiency.toFixed(1)}%`} />
        <KPI title="On-time" value={`${kpis.onTimeDeliveries}/${kpis.totalDeliveries}`} />
      </div>
      <div className="charts">
        <div className="chart-card">
          <h4>On-time vs Late</h4>
          <ChartOnTimeLate onTime={kpis.onTimeDeliveries} late={kpis.totalDeliveries - kpis.onTimeDeliveries} />
        </div>
        <div className="chart-card">
          <h4>Fuel Cost Breakdown</h4>
          <div>Fuel total: ₹{kpis.totalFuelCost.toFixed(2)}</div>
        </div>
      </div>
    </div>
  )
}

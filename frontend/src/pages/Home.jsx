import React, { useEffect, useState } from "react";
import API from "../api";
import { useApp } from "../context/AppContext";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

const COLORS = ["#10b981","#ef4444"]; // onTime, late
const TRAFFIC_COLORS = ["#60a5fa","#f59e0b","#ef4444"]; // Low, Medium, High

export default function Home(){
  const { kpis, setKpis } = useApp();
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await API.get("/analytics/summary");
    setKpis(data);
    setLoading(false);
  };

  useEffect(()=>{ load(); /* refresh on mount */ },[]);

  const summary = kpis || { totalProfit:0, efficiency:0, onTime:0, late:0, fuelCostByTraffic:{Low:0,Medium:0,High:0} };
  const onLate = [
    { name: "On-time", value: summary.onTime },
    { name: "Late", value: summary.late }
  ];
  const fuel = [
    { name: "Low", value: summary.fuelCostByTraffic.Low },
    { name: "Medium", value: summary.fuelCostByTraffic.Medium },
    { name: "High", value: summary.fuelCostByTraffic.High }
  ];

  return (
    <div className="container">
      <div className="grid grid-3">
        <div className="card kpi"><div className="label">Total Profit</div><div className="value">₹ {summary.totalProfit.toLocaleString()}</div></div>
        <div className="card kpi"><div className="label">Efficiency</div><div className="value">{summary.efficiency}%</div></div>
        <div className="card kpi"><div className="label">Deliveries</div><div className="value">{summary.onTime + summary.late}</div></div>
      </div>

      <div className="grid grid-2" style={{marginTop:20}}>
        <div className="card">
          <h3 style={{marginTop:0}}>On-time vs Late</h3>
          <div style={{height:300}}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={onLate} dataKey="value" nameKey="name" label>
                  {onLate.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{marginTop:0}}>Fuel Cost Breakdown</h3>
          <div style={{height:300}}>
            <ResponsiveContainer>
              <BarChart data={fuel}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name"/>
                <YAxis/>
                <Tooltip/>
                <Legend/>
                <Bar dataKey="value" name="Fuel Cost">
                  {fuel.map((entry, index) => (
                    <Cell key={`c-${index}`} fill={TRAFFIC_COLORS[index % TRAFFIC_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {loading && <div style={{marginTop:10, color:"var(--muted)"}}>Loading…</div>}
    </div>
  );
}

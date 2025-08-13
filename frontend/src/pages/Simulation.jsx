import React, { useState } from "react";
import API from "../api";
import { useApp } from "../context/AppContext";
import { Text } from "../components/FormFields";

export default function Simulation(){
  const { setKpis, showToast } = useApp();
  const [form,setForm]=useState({availableDrivers:3,startTime:"09:00",maxHoursPerDriver:8});
  const [last, setLast] = useState(null);
  const [loading,setLoading]=useState(false);

  const run=async e=>{
    e.preventDefault();
    try{
      setLoading(true);
      const { data } = await API.post("/sim/run", form);
      setLast(data);
      setKpis(data.KPIs);
      showToast("Simulation completed");
    }catch(err){
      alert(err.response?.data?.message||"Failed to run");
    }finally{
      setLoading(false);
    }
  };

  return(
    <div className="container">
      <div className="card" style={{marginBottom:16}}>
        <h3 style={{marginTop:0}}>Run Simulation</h3>
        <form onSubmit={run}>
          <div className="form-row">
            <Text label="Available Drivers" type="number" min="1" value={form.availableDrivers} onChange={e=>setForm({...form,availableDrivers:+e.target.value})}/>
            <Text label="Start Time (HH:MM)" value={form.startTime} onChange={e=>setForm({...form,startTime:e.target.value})}/>
            <div className="full">
              <Text label="Max Hours / Driver / Day" type="number" min="1" value={form.maxHoursPerDriver} onChange={e=>setForm({...form,maxHoursPerDriver:+e.target.value})}/>
            </div>
          </div>
          <div className="row-between">
            <div/>
            <button className="btn" disabled={loading}>{loading?"Running…":"Run Simulation"}</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3 style={{marginTop:0}}>Latest Result</h3>
        {!last ? (
          <div style={{color:"var(--muted)"}}>No simulation results yet. Run a simulation.</div>
        ) : (
          <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(last.KPIs,null,2)}</pre>
        )}
      </div>
    </div>
  );
}

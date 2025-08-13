import React, { useEffect, useState } from "react";
import API from "../api";
import Table from "../components/Table";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import CSVUploadButton from "../components/CSVUploadButton";
import { Text } from "../components/FormFields";

export default function Drivers(){
  const [rows,setRows]=useState([]);
  const [open,setOpen]=useState(false);
  const [editing,setEditing]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [form,setForm]=useState({name:"",currentShiftHours:8,past7DaysHours:"8|8|8|8|8|8|8"});

  const cols=[
    { header:"Name", accessor:"name" },
    { header:"Shift Hours", accessor:"currentShiftHours" },
    { header:"Past Week", accessor:"past7DaysHours", render:(r)=>r.past7DaysHours?.join("|") }
  ];

  const load=async()=>{ const {data}=await API.get("/drivers"); setRows(data); };
  useEffect(()=>{ load(); },[]);

  const openCreate=()=>{ setEditing(null); setForm({name:"",currentShiftHours:8,past7DaysHours:"8|8|8|8|8|8|8"}); setOpen(true); };
  const onEdit=(r)=>{ setEditing(r); setForm({ name:r.name, currentShiftHours:r.currentShiftHours, past7DaysHours:r.past7DaysHours.join("|") }); setOpen(true); };
  const onDelete=(r)=> setConfirm(r);

  const save=async()=>{
    const payload={...form, currentShiftHours:+form.currentShiftHours, past7DaysHours:form.past7DaysHours.split("|").map(Number)};
    if(editing) await API.put(`/drivers/${editing._id}`, payload);
    else await API.post(`/drivers`, payload);
    setOpen(false); await load();
  };

  const confirmDelete=async()=>{
    await API.delete(`/drivers/${confirm._id}`);
    setConfirm(null); await load();
  };

  const uploadCSV=async(file)=>{
    const fd=new FormData(); fd.append("file", file);
    await API.post("/drivers/upload", fd, { headers:{ "Content-Type":"multipart/form-data" }});
    await load();
  };

  return (
    <div className="container">
      <div className="row-between" style={{marginBottom:12}}>
        <h2>Drivers</h2>
        <div style={{display:"flex", gap:10}}>
          <CSVUploadButton onUpload={uploadCSV}/>
          <button className="btn" onClick={openCreate}>New Driver</button>
        </div>
      </div>
      <Table columns={cols} rows={rows} onEdit={onEdit} onDelete={onDelete}/>

      <Modal open={open} title={editing?"Edit Driver":"Create Driver"} onClose={()=>setOpen(false)}
        footer={<>
          <button className="btn ghost" onClick={()=>setOpen(false)}>Cancel</button>
          <button className="btn" onClick={save}>{editing?"Update":"Create"}</button>
        </>}>
        <div className="form-row">
          <Text label="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
          <Text label="Shift Hours" type="number" value={form.currentShiftHours} onChange={e=>setForm({...form,currentShiftHours:e.target.value})}/>
          <div className="full"><Text label="Past Week Hours (| separated)" value={form.past7DaysHours} onChange={e=>setForm({...form,past7DaysHours:e.target.value})}/></div>
        </div>
      </Modal>

      <ConfirmDialog open={!!confirm} onCancel={()=>setConfirm(null)} onConfirm={confirmDelete}
        message="Are you sure you want to delete this driver?" />
    </div>
  );
}

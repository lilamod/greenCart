import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import { Text } from "../components/FormFields";

export default function Signup(){
  const nav = useNavigate();
  const [form,setForm]=useState({name:"",email:"",password:""});
  const [msg,setMsg]=useState("");

  const submit=async e=>{
    e.preventDefault();
    try{
      await API.post("/auth/register",form);
      setMsg("Account created. Please login.");
      setTimeout(()=>nav("/login"),1000);
    }catch(err){
      setMsg(err.response?.data?.message||"Signup failed");
    }
  };

  return(
    <div className="container">
      <div className="card" style={{maxWidth:520, margin:"40px auto"}}>
        <h2 style={{marginTop:0}}>Create Manager Account</h2>
        {msg && <div style={{color:"var(--muted)", marginBottom:10}}>{msg}</div>}
        <form onSubmit={submit}>
          <div className="form-row">
            <Text label="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
            <Text label="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
            <div className="full"><Text label="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
          </div>
          <div className="row-between">
            <div/>
            <button className="btn">Sign up</button>
          </div>
        </form>
      </div>
    </div>
  );
}

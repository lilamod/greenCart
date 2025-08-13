import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import { Text } from "../components/FormFields";

export default function Login(){
  const nav = useNavigate();
  const [form,setForm]=useState({email:"",password:""});
  const [error,setError]=useState("");

  const submit=async e=>{
    e.preventDefault();
    try{
      const {data}=await API.post("/auth/login",form);
      localStorage.setItem("token", data.token);
      nav("/");
    }catch(err){
      setError(err.response?.data?.message||"Login failed");
    }
  };

  return(
    <div className="container">
      <div className="card" style={{maxWidth:480, margin:"40px auto"}}>
        <h2 style={{marginTop:0}}>Manager Login</h2>
        {error && <div style={{color:"var(--danger)", marginBottom:10}}>{error}</div>}
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="full"><Text label="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
            <div className="full"><Text label="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
          </div>
          <div className="row-between">
            <div/>
            <button className="btn" type="submit">Login</button>
          </div>
        </form>
      </div>
    </div>
  );
}

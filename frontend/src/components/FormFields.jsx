import React from "react";

export const Text = ({label, ...props}) => (
  <div>
    <label style={{display:"block", fontSize:13, color:"var(--muted)", marginBottom:6}}>{label}</label>
    <input className="input" {...props}/>
  </div>
);

export const Select = ({label, children, ...props}) => (
  <div>
    <label style={{display:"block", fontSize:13, color:"var(--muted)", marginBottom:6}}>{label}</label>
    <select {...props}/>
    {children}
  </div>
);

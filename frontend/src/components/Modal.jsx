import React from "react";

export default function Modal({ open, title, children, onClose, footer }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e)=>e.stopPropagation()}>
        {title && <h3>{title}</h3>}
        <div>{children}</div>
        <div style={{marginTop:14, display:"flex", justifyContent:"flex-end", gap:10}}>
          {footer}
        </div>
      </div>
    </div>
  );
}

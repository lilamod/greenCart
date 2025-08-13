import React from "react";
import { FaEdit, FaTrash } from "react-icons/fa";

export default function Table({ columns, rows, onEdit, onDelete }) {
  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>{columns.map(c=> <th key={c.accessor}>{c.header}</th>)}
              <th style={{width:120}}>Actions</th></tr>
        </thead>
        <tbody>
          {rows.map(r=>(
            <tr key={r._id || r.id}>
              {columns.map(c=> <td key={c.accessor}>{c.render? c.render(r): r[c.accessor]}</td>)}
              <td>
                <div className="row-actions">
                  <button className="icon-btn" title="Edit" onClick={()=>onEdit(r)}><FaEdit/></button>
                  <button className="icon-btn" title="Delete" onClick={()=>onDelete(r)}><FaTrash/></button>
                </div>
              </td>
            </tr>
          ))}
          {rows.length===0 && (
            <tr><td colSpan={columns.length+1} style={{color:"var(--muted)", padding:"20px"}}>No records.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

import React, { useRef } from "react";
import { FaFileCsv } from "react-icons/fa";

export default function CSVUploadButton({ onUpload, label = "Upload CSV" }) {
  const inputRef = useRef(null);
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
    e.target.value = null;
  };
  return (
    <>
      <button className="btn" onClick={()=>inputRef.current?.click()}>
        <FaFileCsv style={{marginRight:8}}/> {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        style={{ display: "none" }}
        onChange={handleChange}
      />
    </>
  );
}

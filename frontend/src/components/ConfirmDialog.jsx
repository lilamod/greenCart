import React from "react";
import Modal from "./Modal";

export default function ConfirmDialog({ open, message, onConfirm, onCancel }) {
  return (
    <Modal open={open} title="Confirm delete" onClose={onCancel}
      footer={
        <>
          <button className="btn ghost" onClick={onCancel}>No</button>
          <button className="btn danger" onClick={onConfirm}>Yes, delete</button>
        </>
      }>
      <p>{message || "Are you sure you want to delete this data?"}</p>
    </Modal>
  );
}

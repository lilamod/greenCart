import React, { useEffect, useState } from "react";
import API from "../api";
import Table from "../components/Table";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import CSVUploadButton from "../components/CSVUploadButton";
import { Text } from "../components/FormFields";

export default function Orders() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({
    orderId: "",
    valueRs: "",
    assignedRoute: "",
    deliveryTimestamp: "06:42", // Default value in HH:MM format
  });

  const cols = [
    { header: "Order ID", accessor: "orderId" },
    { header: "Value (₹)", accessor: "valueRs" },
    { header: "Route ID", accessor: "assignedRoute" },
    {
      header: "Delivery (HH:MM)",
      accessor: "deliveryTimestamp", // No need for conversion here
      Cell: ({ value }) => value // Just display the value as it is
    }
  ];

  const load = async () => {
    const { data } = await API.get("/orders");
    setRows(data);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ orderId: "", valueRs: "", assignedRoute: "", deliveryTimestamp: "06:42" });
    setOpen(true);
  };

  const onEdit = (r) => {
    setEditing(r);
    setForm({
      orderId: r.orderId,
      valueRs: r.valueRs,
      assignedRoute: r.assignedRoute,
      deliveryTimestamp: formatDeliveryTime(r.deliveryTimestamp),  // No need to format it, it's already in HH:MM
    });
    setOpen(true);
  };

  const onDelete = (r) => setConfirm(r);

  const save = async () => {
    const payload = {
      ...form,
      orderId: +form.orderId,
      valueRs: +form.valueRs,
      assignedRoute: +form.assignedRoute
    };
    if (editing) {
      await API.put(`/orders/${editing._id}`, payload);
    } else {
      await API.post(`/orders`, payload);
    }
    setOpen(false);
    await load();
  };

  const confirmDelete = async () => {
    await API.delete(`/orders/${confirm._id}`);
    setConfirm(null);
    await load();
  };

  const uploadCSV = async (file) => {
    const fd = new FormData();
    fd.append("file", file);
    await API.post("/orders/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
    await load();
  };

  const formatDeliveryTime = (timestamp) => {
    // Assuming timestamp is in "HH:MM" format (e.g., "06:42")
    const [hours, minutes] = timestamp.split(":");
    
    // Get the current date
    const currentDate = new Date();
    
    // Set the hours and minutes from the timestamp, while keeping the current date
    currentDate.setHours(hours);
    currentDate.setMinutes(minutes);
    currentDate.setSeconds(0);
    currentDate.setMilliseconds(0);
    
    // Extract the time as "HH:MM"
    const formattedTime = `${currentDate.getHours().toString().padStart(2, "0")}:${currentDate.getMinutes().toString().padStart(2, "0")}`;
    
    return formattedTime;
  };

  
  return (
    <div className="container">
      <div className="row-between" style={{ marginBottom: 12 }}>
        <h2>Orders</h2>
        <div style={{ display: "flex", gap: 10 }}>
          <CSVUploadButton onUpload={uploadCSV} />
          <button className="btn" onClick={openCreate}>
            New Order
          </button>
        </div>
      </div>
      <Table columns={cols} rows={rows} onEdit={onEdit} onDelete={onDelete} />

      <Modal
        open={open}
        title={editing ? "Edit Order" : "Create Order"}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="btn ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn" onClick={save}>
              {editing ? "Update" : "Create"}
            </button>
          </>
        }
      >
        <div className="form-row">
          <Text
            label="Order ID"
            type="number"
            value={form.orderId}
            onChange={(e) => setForm({ ...form, orderId: e.target.value })}
          />
          <Text
            label="Value (₹)"
            type="number"
            value={form.valueRs}
            onChange={(e) => setForm({ ...form, valueRs: e.target.value })}
          />
          <Text
            label="Route ID"
            type="number"
            value={form.assignedRoute}
            onChange={(e) => setForm({ ...form, assignedRoute: e.target.value })}
          />
          <Text
            label="Delivery Time (HH:MM)"
            value={form.deliveryTimestamp}
            onChange={(e) => {
              // Ensure the input follows HH:MM format (can add validation here)
              const value = e.target.value;
              if (/^\d{1,2}:\d{2}$/.test(value)) {
                setForm({ ...form, deliveryTimestamp: value });
              }
            }}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onCancel={() => setConfirm(null)}
        onConfirm={confirmDelete}
        message="Are you sure you want to delete this order?"
      />
    </div>
  );
}

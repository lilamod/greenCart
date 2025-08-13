import React, { useEffect, useState } from "react";
import API from "../api";
import Table from "../components/Table";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import CSVUploadButton from "../components/CSVUploadButton";
import { Text } from "../components/FormFields";

export default function Routes() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({
    routeId: "",
    distanceKm: "",
    trafficLevel: "Low", // Default value set to "Low"
    baseTimeMinutes: ""
  });

  const cols = [
    { header: "Route ID", accessor: "routeId" },
    { header: "Distance (km)", accessor: "distanceKm" },
    { header: "Traffic", accessor: "trafficLevel" },
    { header: "Base Time (min)", accessor: "baseTimeMinutes" }
  ];

  const load = async () => {
    const { data } = await API.get("/routes");
    setRows(data);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ routeId: "", distanceKm: "", trafficLevel: "Low", baseTimeMinutes: "" });
    setOpen(true);
  };

  const onEdit = (r) => {
    setEditing(r);
    setForm({
      routeId: r.routeId,
      distanceKm: r.distanceKm,
      trafficLevel: r.trafficLevel,
      baseTimeMinutes: r.baseTimeMinutes
    });
    setOpen(true);
  };

  const onDelete = (r) => setConfirm(r);

  const save = async () => {
    const payload = {
      ...form,
      routeId: +form.routeId,
      distanceKm: +form.distanceKm,
      baseTimeMinutes: +form.baseTimeMinutes
    };

    if (editing) {
      await API.put(`/routes/${editing._id}`, payload);
    } else {
      await API.post(`/routes`, payload);
    }

    setOpen(false);
    await load();
  };

  const confirmDelete = async () => {
    await API.delete(`/routes/${confirm._id}`);
    setConfirm(null);
    await load();
  };

  const uploadCSV = async (file) => {
    const fd = new FormData();
    fd.append("file", file);
    await API.post("/routes/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
    await load();
  };

  return (
    <div className="container">
      <div className="row-between" style={{ marginBottom: 12 }}>
        <h2>Routes</h2>
        <div style={{ display: "flex", gap: 10 }}>
          <CSVUploadButton onUpload={uploadCSV} />
          <button className="btn" onClick={openCreate}>
            New Route
          </button>
        </div>
      </div>
      <Table columns={cols} rows={rows} onEdit={onEdit} onDelete={onDelete} />

      <Modal open={open} title={editing ? "Edit Route" : "Create Route"} onClose={() => setOpen(false)} 
        footer={<>
          <button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn" onClick={save}>{editing ? "Update" : "Create"}</button>
        </>}>
        <div className="form-row">
          <Text label="Route ID" type="number" value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })} />
          <Text label="Distance (km)" type="number" value={form.distanceKm} onChange={e => setForm({ ...form, distanceKm: e.target.value })} />
          <div className="form-group">
            <label>Traffic (Low/Medium/High)</label>
            <select
              value={form.trafficLevel}
              onChange={e => setForm({ ...form, trafficLevel: e.target.value })}
              className="form-input"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <Text label="Base Time (min)" type="number" value={form.baseTimeMinutes} onChange={e => setForm({ ...form, baseTimeMinutes: e.target.value })} />
        </div>
      </Modal>

      <ConfirmDialog open={!!confirm} onCancel={() => setConfirm(null)} onConfirm={confirmDelete} 
        message="Are you sure you want to delete this route?" />
    </div>
  );
}

import React, { useState, useEffect, useMemo } from "react";
import {
  Table, Button, Modal, Form, Input, InputNumber, DatePicker, Upload,
  message, Popconfirm, Spin, Tooltip,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined,
  CloseOutlined, TableOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

/* ==================================================================
   Brand tokens (shared across CalShop)
=================================================================== */
const gold = "linear-gradient(135deg, #E9C687 0%, #C9A05C 45%, #9C7A3C 100%)";
const inkGrad = "linear-gradient(135deg, #26272E 0%, #17181C 100%)";
const ink = "#17181C";
const slate = "#6B7280";
const border = "#EAE7DF";
const goldTint = "#FBF3E2";
const goldText = "#9C7A3C";

/* ==================================================================
   Generic row-level API — one function per verb, parameterized by
   table name. Point these at real REST endpoints, e.g.:

     GET    /api/db/tables/:table/rows
     POST   /api/db/tables/:table/rows
     PUT    /api/db/tables/:table/rows/:pk
     DELETE /api/db/tables/:table/rows/:pk

   For now they operate on an in-memory seed per table so the grid
   is fully clickable before the backend is wired up.
=================================================================== */
const API_BASE = "/api/db";

const SEED_ROWS = {
  FixtureRequest: [
    {
      Id: 1, GID: "GID-2203", Customer: "TVS Motor", PartName: "Bracket Assy", FixtureOwner: "R. Kumar",
      CustomerPONumber: "PO-5521", VolumePerDay: 450, CycleTimePerPart: 34.5, PrimaryMachine: "DR-00-E",
      ProductionTeam: "Team A", QualityTeam: "Team Q1", FoundryTeam: "Team F1", ToolingTeam: "Team T1",
      SampleLocation: "Chennai", ProductionLocation: "Coimbatore", RequestedBy: "R. Kumar", ApprovedBy: "S. Priya",
      DesignRequiredDate: "2026-06-21", FixtureRequiredDate: "2026-06-22", SampleSubmissionDate: "2026-06-23",
      Status: "Accepted", TotalNewFixtures: 11, TotalDuplication: 12, NetFixtures: 23,
      CreatedDate: "2026-06-23T21:35:09", NewFixture: "Accepted",
    },
    {
      Id: 2, GID: "GID-2204", Customer: "Ashok Leyland", PartName: "Cam Cover", FixtureOwner: "S. Priya",
      CustomerPONumber: "PO-5522", VolumePerDay: 220, CycleTimePerPart: 28, PrimaryMachine: "DR-01-E",
      ProductionTeam: "Team B", QualityTeam: "Team Q2", FoundryTeam: "Team F2", ToolingTeam: "Team T2",
      SampleLocation: "Chennai", ProductionLocation: "Pune", RequestedBy: "S. Priya", ApprovedBy: "",
      DesignRequiredDate: "2026-07-05", FixtureRequiredDate: "2026-07-10", SampleSubmissionDate: "",
      Status: "Raised", TotalNewFixtures: 4, TotalDuplication: 2, NetFixtures: 6,
      CreatedDate: "2026-07-01T10:12:00", NewFixture: "Raised",
    },
  ],
  FixtureRequestDetails: [],
  FixtureSetup: [],
};

const dbApi = {
  getTableData: async (tableName) => {
    // return fetch(`${API_BASE}/tables/${tableName}/rows`).then((r) => r.json());
    return SEED_ROWS[tableName] || [];
  },
  createRow: async (tableName, values) => {
    // return fetch(`${API_BASE}/tables/${tableName}/rows`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }).then((r) => r.json());
    const nextId = Math.floor(1000 + Math.random() * 9000);
    return { ...values, [Object.keys(values).includes("Id") ? "Id" : "id"]: nextId, CreatedDate: new Date().toISOString() };
  },
  updateRow: async (tableName, pkValue, values) => {
    // return fetch(`${API_BASE}/tables/${tableName}/rows/${pkValue}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }).then((r) => r.json());
    return { ...values };
  },
  deleteRow: async (tableName, pkValue) => {
    // return fetch(`${API_BASE}/tables/${tableName}/rows/${pkValue}`, { method: "DELETE" });
    return true;
  },
};

/* ------------------------------------------------------------------
   Helpers to turn a column definition into the right form control
------------------------------------------------------------------- */
const isDateCol = (col) => col.type?.toLowerCase().includes("date");
const isNumberCol = (col) => /^(int|decimal|float|numeric|bigint)/i.test(col.type || "");
const isFileCol = (col) => col.type?.toLowerCase().includes("varbinary");

function fieldFor(col) {
  if (isDateCol(col)) return <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />;
  if (isNumberCol(col)) return <InputNumber style={{ width: "100%" }} />;
  if (isFileCol(col)) return (
    <Upload maxCount={1} beforeUpload={() => false}>
      <Button icon={<UploadOutlined />} style={{ borderColor: border }}>Upload</Button>
    </Upload>
  );
  return <Input />;
}

/* ==================================================================
   Add / Edit row modal — built dynamically from table.columns
=================================================================== */
function RowFormModal({ open, onCancel, onSave, table, record }) {
  const [form] = Form.useForm();
  const editableCols = table.columns.filter(
    (c) => c.name !== table.primaryKey && c.name !== "CreatedDate"
  );

  useEffect(() => {
    if (open) {
      const values = { ...record };
      editableCols.forEach((c) => {
        if (isDateCol(c) && values[c.name]) values[c.name] = dayjs(values[c.name]);
      });
      form.setFieldsValue(values);
    }
  }, [open, record]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOk = () => {
    form.validateFields().then((values) => {
      const payload = { ...values };
      editableCols.forEach((c) => {
        if (isDateCol(c) && payload[c.name]?.toISOString) payload[c.name] = payload[c.name].toISOString();
      });
      onSave(payload);
      form.resetFields();
    });
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={handleOk}
      width={760}
      okText={record ? "Save Changes" : "Add Row"}
      okButtonProps={{ style: { backgroundImage: gold, border: "none", fontWeight: 700 } }}
      cancelButtonProps={{ style: { borderColor: border, color: slate } }}
      title={
        <span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, color: ink }}>
          {record ? `Edit ${table.name} Row` : `Add ${table.name} Row`}
        </span>
      }
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          {editableCols.map((c) => (
            <Form.Item
              key={c.name}
              label={<span style={{ fontSize: 13, fontWeight: 600, color: ink }}>{c.name}</span>}
              name={c.name}
              rules={c.nullable === false ? [{ required: true, message: `${c.name} is required` }] : []}
            >
              {fieldFor(c)}
            </Form.Item>
          ))}
        </div>
      </Form>
    </Modal>
  );
}

/* ==================================================================
   Main data grid overlay for one table
=================================================================== */
export default function TableDataManager({ table, onClose }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await dbApi.getTableData(table.name);
      setRows(data);
    } catch (e) {
      message.error("Failed to load table data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [table.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const pk = table.primaryKey;

  const columns = useMemo(() => (
    table.columns.map((c) => ({
      title: c.name,
      dataIndex: c.name,
      key: c.name,
      ellipsis: true,
      render: (v) => {
        if (v === null || v === undefined || v === "") return <span style={{ color: "#C7C9CE" }}>—</span>;
        if (isDateCol(c)) {
          return <span style={{ fontSize: 12, color: slate }}>{dayjs(v).isValid() ? dayjs(v).format("DD/MM/YYYY HH:mm") : v}</span>;
        }
        if (c.name === pk || isNumberCol(c)) {
          return <span style={{  fontSize: 12.5, fontWeight: c.name === pk ? 700 : 400, color: ink }}>{v}</span>;
        }
        return <span style={{ fontSize: 13, color: ink }}>{String(v)}</span>;
      },
    }))
  ), [table]);

  const actionColumn = {
    title: "Actions", key: "actions", fixed: "right", width: 110, align: "center",
    render: (_, record) => (
      <>
        <Tooltip title="Edit">
          <Button type="text" icon={<EditOutlined />} onClick={() => { setEditingRow(record); setFormOpen(true); }} />
        </Tooltip>
        <Popconfirm
          title={`Delete this ${table.name} row?`}
          description="This cannot be undone."
          okText="Delete"
          okButtonProps={{ danger: true }}
          onConfirm={async () => {
            try {
              await dbApi.deleteRow(table.name, record[pk]);
              setRows((prev) => prev.filter((r) => r[pk] !== record[pk]));
              message.success("Row deleted");
            } catch (e) {
              message.error("Delete failed");
            }
          }}
        >
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      </>
    ),
  };

  const handleSave = async (values) => {
    try {
      if (editingRow) {
        const updated = await dbApi.updateRow(table.name, editingRow[pk], values);
        setRows((prev) => prev.map((r) => (r[pk] === editingRow[pk] ? { ...r, ...updated } : r)));
        message.success("Row updated");
      } else {
        const created = await dbApi.createRow(table.name, values);
        setRows((prev) => [created, ...prev]);
        message.success("Row added");
      }
      setFormOpen(false);
      setEditingRow(null);
    } catch (e) {
      message.error("Save failed");
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 999, background: "rgba(23,24,28,0.45)", backdropFilter: "blur(2px)", overflowY: "auto",marginTop:64 }}>
      <style>{`
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap");
        .cs-data-table .ant-table-thead > tr > th { background:#FAF8F3 !important; color:${ink}; font-weight:700; font-size:11.5px; border-bottom:1px solid ${border} !important; white-space:nowrap; }
        .cs-data-table .ant-table-tbody > tr:hover > td { background:#FBF9F4 !important; }
      `}</style>

      <Button
        type="text" icon={<CloseOutlined />} onClick={onClose}
        style={{ position: "fixed", top: 20, right: 20, zIndex: 1000, width: 40, height: 40, borderRadius: "50%", background: "#fff", boxShadow: "0 6px 18px rgba(0,0,0,0.18)" }}
      />

      <div style={{
        backgroundImage: inkGrad, borderRadius: 18, margin: "24px auto 0", maxWidth: 1400,
        padding: "18px 28px", boxShadow: "0 12px 32px rgba(0,0,0,0.22)", display: "flex",
        alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <TableOutlined style={{ color: goldText, fontSize: 15 }} />
          </div>
          <div>
            <div style={{ color: "#B9BBC2", fontSize: 11.5, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase" }}>{table.schema}</div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 19, fontFamily: "'Sora', sans-serif" }}>{table.name}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ color: "#B9BBC2", fontSize: 13 }}>{rows.length} row{rows.length !== 1 ? "s" : ""}</span>
          <Button
            icon={<PlusOutlined />}
            onClick={() => { setEditingRow(null); setFormOpen(true); }}
            style={{ backgroundImage: gold, border: "none", color: "#fff", fontWeight: 700, borderRadius: 9 }}
          >
            Add Row
          </Button>
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: "20px auto 40px", padding: "0 20px" }}>
        <div style={{ background: "#fff", border: `1px solid ${border}`, borderRadius: 16, overflow: "hidden" }}>
          <Spin spinning={loading}>
            <Table
              className="cs-data-table"
              columns={[...columns, actionColumn]}
              dataSource={rows}
              rowKey={pk}
              pagination={{ pageSize: 10 }}
              scroll={{ x: "max-content" }}
              locale={{ emptyText: `No rows in ${table.name} yet` }}
            />
          </Spin>
        </div>
      </div>

      <RowFormModal
        open={formOpen}
        onCancel={() => { setFormOpen(false); setEditingRow(null); }}
        onSave={handleSave}
        table={table}
        record={editingRow}
      />
    </div>
  );
}
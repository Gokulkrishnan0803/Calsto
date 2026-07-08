import React, { useState, useMemo, useEffect } from "react";
import {
    Database, Search, RefreshCw, Table2, KeyRound, Eye, Plus, Pencil,
    Trash2, X, ArrowLeft, ChevronRight, AlertTriangle, Inbox, Save, Layers,
} from "lucide-react";
import { getTables } from "../../services/api";

/* ============================================================
   Brand tokens — derived from the CalShop wordmark
   (black "CAL" + gold-bronze gradient "SHOP")
============================================================ */
const GOLD = "linear-gradient(135deg, #E9C687 0%, #C9A05C 45%, #9C7A3C 100%)";
const INK = "#17181C";
const SLATE = "#6B7280";
const SLATE_LT = "#9AA0AC";
const BORDER = "#E7E4DB";
const GOLD_TINT = "#FBF3E2";
const GOLD_TEXT = "#9C7A3C";
const SURFACE = "#F6F4EF";

const FONT_DISPLAY = "'";
const FONT_BODY = "";
const FONT_MONO = "";

/* ============================================================
   Schema — seeded from INFORMATION_SCHEMA shape.
   listColumns = curated subset shown in the data grid;
   the full column set still drives the Add/Edit form.
============================================================ */


const SEED_DATA = {
    FixtureRequest: [
        {
            Id: 1, GID: "FR-2026-0001", Customer: "Bosch Automotive", PartName: "Transmission Housing Bracket",
            FixtureOwner: "Ravi Kumar", CustomerPONumber: "PO-88213", VolumePerDay: 450, CycleTimePerPart: 38.5,
            PrimaryMachine: "VMC-12", ProductionTeam: "Line A", QualityTeam: "QA-North", FoundryTeam: "Foundry-2",
            ToolingTeam: "Tooling-East", SampleLocation: "Plant 3", ProductionLocation: "Plant 1",
            RequestedBy: "S. Iyer", ApprovedBy: "M. Chandran", DesignRequiredDate: "2026-06-10",
            FixtureRequiredDate: "2026-07-15", SampleSubmissionDate: "2026-07-20", Status: "In Progress",
            TotalNewFixtures: 3, TotalDuplication: 1, NetFixtures: 4, CreatedDate: "2026-05-28", NewFixture: "Yes",
        },
        {
            Id: 2, GID: "FR-2026-0002", Customer: "Continental", PartName: "Brake Caliper Mount",
            FixtureOwner: "Arun Prakash", CustomerPONumber: "PO-77410", VolumePerDay: 220, CycleTimePerPart: 52.0,
            PrimaryMachine: "VMC-07", ProductionTeam: "Line B", QualityTeam: "QA-South", FoundryTeam: "Foundry-1",
            ToolingTeam: "Tooling-West", SampleLocation: "Plant 2", ProductionLocation: "Plant 2",
            RequestedBy: "K. Bala", ApprovedBy: "M. Chandran", DesignRequiredDate: "2026-06-18",
            FixtureRequiredDate: "2026-07-25", SampleSubmissionDate: "2026-07-30", Status: "Pending Approval",
            TotalNewFixtures: 2, TotalDuplication: 0, NetFixtures: 2, CreatedDate: "2026-06-02", NewFixture: "Yes",
        },
    ],
    FixtureRequestDetails: [],
    FixtureSetup: [],
};

/* ============================================================
   Small building blocks
============================================================ */
function Badge({ children, tone = "neutral" }) {
    const tones = {
        neutral: { bg: "#F0EFEA", fg: "#5B5D63", bd: "#DEDCD3" },
        gold: { bg: GOLD_TINT, fg: GOLD_TEXT, bd: "#EBCE93" },
        green: { bg: "#EAF6EE", fg: "#2E7D46", bd: "#C7E8D0" },
        red: { bg: "#FCEEED", fg: "#B3392C", bd: "#F3CFC9" },
        blue: { bg: "#EAF1FB", fg: "#2A5EA6", bd: "#CBDCF3" },
    };
    const t = tones[tone] || tones.neutral;
    return (
        <span style={{
            fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
            background: t.bg, color: t.fg, border: `1px solid ${t.bd}`, whiteSpace: "nowrap",
        }}>
            {children}
        </span>
    );
}

function statusTone(v) {
    if (!v) return "neutral";
    const s = v.toLowerCase();
    if (s.includes("progress") || s.includes("fabrication") || s.includes("assigned")) return "blue";
    if (s.includes("complete") || s.includes("accept")) return "green";
    if (s.includes("reject")) return "red";
    if (s.includes("pending") || s.includes("draft")) return "gold";
    return "neutral";
}

function IconBtn({ icon: Icon, label, onClick, tone = "default", size = "md" }) {
    const styles = {
        default: { bg: "#fff", fg: SLATE, bd: BORDER },
        gold: { bg: "#fff", fg: GOLD_TEXT, bd: "#EBCE93" },
        danger: { bg: "#fff", fg: "#B3392C", bd: "#F3CFC9" },
        primary: { bg: null, fg: "#fff", bd: "transparent" },
    }[tone];
    const pad = size === "sm" ? "6px 10px" : "8px 14px";
    return (
        <button
            onClick={onClick}
            title={label}
            style={{
                display: "inline-flex", alignItems: "center", gap: 6, padding: pad, borderRadius: 8,
                border: `1px solid ${styles.bd}`, background: tone === "primary" ? undefined : styles.bg,
                backgroundImage: tone === "primary" ? GOLD : undefined,
                color: styles.fg, fontWeight: 600, fontSize: 13, cursor: "pointer",
                fontFamily: FONT_BODY, transition: "opacity .15s", whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
            <Icon size={14} />
            {label}
        </button>
    );
}

function Modal({ open, onClose, title, icon: Icon, width = 560, children, footer }) {
    if (!open) return null;
    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed", inset: 0, background: "rgba(23,24,28,0.45)", zIndex: 1000,
                display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "#fff", borderRadius: 16, width: "100%", maxWidth: width,
                    maxHeight: "88vh", display: "flex", flexDirection: "column",
                    boxShadow: "0 20px 60px rgba(23,24,28,0.25)", overflow: "hidden",
                }}
            >
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "16px 20px", borderBottom: `1px solid ${BORDER}`,
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {Icon && <Icon size={17} style={{ color: GOLD_TEXT }} />}
                        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 16, color: INK }}>{title}</span>
                    </div>
                    <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: SLATE, padding: 4 }}>
                        <X size={18} />
                    </button>
                </div>
                <div style={{ padding: 20, overflowY: "auto" }}>{children}</div>
                {footer && (
                    <div style={{
                        padding: "14px 20px", borderTop: `1px solid ${BORDER}`,
                        display: "flex", justifyContent: "flex-end", gap: 10, background: SURFACE,
                    }}>
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}

/* ============================================================
   Dynamic form field, driven by column metadata
============================================================ */
function FormField({ col, value, onChange, error, refData }) {
    const labelStyle = {
        fontSize: 12, fontWeight: 700, color: SLATE, marginBottom: 5,
        display: "flex", alignItems: "center", gap: 6,
    };
    const inputBase = {
        width: "100%", padding: "8px 11px", borderRadius: 8, fontSize: 13.5,
        border: `1px solid ${error ? "#E29B90" : BORDER}`, fontFamily: FONT_BODY,
        color: INK, outline: "none", background: "#fff", boxSizing: "border-box",
    };

    if (col.file) {
        return (
            <div>
                <div style={labelStyle}>{col.name}</div>
                <div style={{
                    ...inputBase, color: SLATE_LT, background: "#FAF9F6", cursor: "not-allowed",
                    fontStyle: "italic", fontSize: 12.5,
                }}>
                    Binary attachment — managed outside this form
                </div>
            </div>
        );
    }

    if (col.ref && refData) {
        return (
            <div>
                <div style={labelStyle}>
                    {col.name} {!col.nullable && <span style={{ color: "#B3392C" }}>*</span>}
                </div>
                <select value={value ?? ""} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : "")} style={{ ...inputBase, cursor: "pointer" }}>
                    <option value="">Select {col.ref}…</option>
                    {refData.map((r) => (
                        <option key={r.Id} value={r.Id}>{r.GID} — {r.Customer || r.PartName}</option>
                    ))}
                </select>
                {error && <div style={{ fontSize: 11, color: "#B3392C", marginTop: 3 }}>{error}</div>}
            </div>
        );
    }

    if (col.options) {
        return (
            <div>
                <div style={labelStyle}>
                    {col.name} {!col.nullable && <span style={{ color: "#B3392C" }}>*</span>}
                </div>
                <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} style={{ ...inputBase, cursor: "pointer" }}>
                    <option value="">Select…</option>
                    {col.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                {error && <div style={{ fontSize: 11, color: "#B3392C", marginTop: 3 }}>{error}</div>}
            </div>
        );
    }

    if (col.type.includes("datetime")) {
        return (
            <div>
                <div style={labelStyle}>
                    {col.name} {!col.nullable && <span style={{ color: "#B3392C" }}>*</span>}
                </div>
                <input type="date" value={value || ""} onChange={(e) => onChange(e.target.value)} style={inputBase} />
                {error && <div style={{ fontSize: 11, color: "#B3392C", marginTop: 3 }}>{error}</div>}
            </div>
        );
    }

    if (col.type.includes("int") || col.type.includes("decimal")) {
        return (
            <div>
                <div style={labelStyle}>
                    {col.name} {!col.nullable && <span style={{ color: "#B3392C" }}>*</span>}
                </div>
                <input
                    type="number"
                    step={col.type.includes("decimal") ? "0.01" : "1"}
                    value={value ?? ""}
                    onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
                    style={inputBase}
                />
                {error && <div style={{ fontSize: 11, color: "#B3392C", marginTop: 3 }}>{error}</div>}
            </div>
        );
    }

    return (
        <div>
            <div style={labelStyle}>
                {col.name} {!col.nullable && <span style={{ color: "#B3392C" }}>*</span>}
            </div>
            <input type="text" value={value ?? ""} onChange={(e) => onChange(e.target.value)} style={inputBase} />
            {error && <div style={{ fontSize: 11, color: "#B3392C", marginTop: 3 }}>{error}</div>}
        </div>
    );
}

/* ============================================================
   Record form modal (Add / Edit)
============================================================ */
function RecordFormModal({ open, onClose, table, mode, row, onSave, refData }) {
    const editableCols = table ? table.columns.filter((c) => !c.auto) : [];
    const [values, setValues] = useState({});
    const [errors, setErrors] = useState({});

    React.useEffect(() => {
        if (open && table) {
            const init = {};
            editableCols.forEach((c) => { init[c.name] = row ? row[c.name] ?? "" : ""; });
            setValues(init);
            setErrors({});
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, table, row]);

    if (!open || !table) return null;

    const handleSave = () => {
        const errs = {};
        editableCols.forEach((c) => {
            if (!c.nullable && !c.file && (values[c.name] === "" || values[c.name] === undefined || values[c.name] === null)) {
                errs[c.name] = "Required";
            }
        });
        if (Object.keys(errs).length) { setErrors(errs); return; }
        onSave(values);
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={mode === "add" ? `New ${table.name} record` : `Edit ${table.name} record`}
            icon={mode === "add" ? Plus : Pencil}
            width={680}
            footer={
                <>
                    <IconBtn icon={X} label="Cancel" onClick={onClose} />
                    <IconBtn icon={Save} label={mode === "add" ? "Create record" : "Save changes"} tone="primary" onClick={handleSave} />
                </>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 18px" }}>
                {editableCols.map((c) => (
                    <div key={c.name} style={c.type.includes("500") || c.type.includes("200") ? { gridColumn: "1 / -1" } : undefined}>
                        <FormField
                            col={c}
                            value={values[c.name]}
                            onChange={(v) => setValues((s) => ({ ...s, [c.name]: v }))}
                            error={errors[c.name]}
                            refData={c.ref ? refData[c.ref] : null}
                        />
                    </div>
                ))}
            </div>
        </Modal>
    );
}

/* ============================================================
   Delete confirmation modal
============================================================ */
function DeleteModal({ open, onClose, onConfirm, label }) {
    return (
        <Modal open={open} onClose={onClose} title="Delete record" icon={AlertTriangle} width={420}
            footer={
                <>
                    <IconBtn icon={X} label="Cancel" onClick={onClose} />
                    <IconBtn icon={Trash2} label="Delete" tone="danger" onClick={onConfirm} />
                </>
            }
        >
            <p style={{ fontSize: 13.5, color: SLATE, lineHeight: 1.6, margin: 0 }}>
                This will permanently remove <b style={{ color: INK }}>{label}</b> from the table. This action can't be undone.
            </p>
        </Modal>
    );
}

/* ============================================================
   Schema modal (column definitions)
============================================================ */
function SchemaModal({ open, onClose, table }) {
    if (!open || !table) return null;
    return (
        <Modal open={open} onClose={onClose} title={`${table.schema}.${table.name}`} icon={Table2} width={620}>
            <div style={{ maxHeight: 440, overflowY: "auto", border: `1px solid ${BORDER}`, borderRadius: 10 }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "#FAF8F3" }}>
                            {["Column", "Data Type", "Nullable"].map((h) => (
                                <th key={h} style={{ textAlign: h === "Nullable" ? "center" : "left", padding: "9px 12px", fontSize: 11.5, fontWeight: 700, color: INK, borderBottom: `1px solid ${BORDER}` }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {table.columns.map((c) => (
                            <tr key={c.name} style={{ borderBottom: `1px solid ${BORDER}` }}>
                                <td style={{ padding: "9px 12px", fontFamily: FONT_MONO, fontSize: 12.5, fontWeight: 600, color: INK }}>
                                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                        {c.key && <KeyRound size={12} style={{ color: GOLD_TEXT }} />}
                                        {c.name}
                                    </span>
                                </td>
                                <td style={{ padding: "9px 12px", fontFamily: FONT_MONO, fontSize: 12, color: SLATE }}>{c.type}</td>
                                <td style={{ padding: "9px 12px", textAlign: "center" }}>
                                    <Badge tone={c.nullable ? "neutral" : "gold"}>{c.nullable ? "YES" : "NO"}</Badge>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Modal>
    );
}

/* ============================================================
   Data grid view (per-table CRUD)
============================================================ */
function DataView({ table, rows, refData, onBack, onAdd, onEdit, onDelete }) {
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter((r) => table.listColumns.some((c) => String(r[c] ?? "").toLowerCase().includes(q)));
    }, [rows, search, table]);

    const renderCell = (col, row) => {
        const v = row[col];
        const colDef = table.columns.find((c) => c.name === col);
        if (col === table.idField) {
            return <span style={{ fontFamily: FONT_MONO, fontWeight: 700, color: INK, fontSize: 12.5 }}>{v}</span>;
        }
        if (colDef?.ref) {
            const parent = (refData[colDef.ref] || []).find((r) => r.Id === v);
            return parent ? <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: GOLD_TEXT, fontWeight: 600 }}>{parent.GID}</span> : <span style={{ color: SLATE_LT }}>—</span>;
        }
        if (colDef?.type.includes("datetime")) {
            return <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: SLATE }}>{v || "—"}</span>;
        }
        if (col === "Status" || col === "SetupStatus") {
            return v ? <Badge tone={statusTone(v)}>{v}</Badge> : <span style={{ color: SLATE_LT }}>—</span>;
        }
        if (v === "" || v === undefined || v === null) return <span style={{ color: SLATE_LT }}>—</span>;
        return <span style={{ fontSize: 13, color: INK }}>{String(v)}</span>;
    };

    return (
        <>
            {/* breadcrumb */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: SLATE, marginBottom: 14 }}>
                <button onClick={onBack} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: SLATE, display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
                    <Database size={13} /> cal_fixture
                </button>
                <ChevronRight size={13} />
                <span style={{ fontFamily: FONT_MONO, fontWeight: 700, color: INK }}>{table.name}</span>
            </div>

            {/* toolbar */}
            <div style={{
                background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: "18px 22px",
                display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, marginBottom: 18,
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <IconBtn icon={ArrowLeft} label="Back to tables" onClick={onBack} size="sm" />
                    <div style={{ width: 1, height: 24, background: BORDER }} />
                    <div style={{ width: 36, height: 36, borderRadius: 9, backgroundImage: GOLD, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Table2 size={16} style={{ color: "#fff" }} />
                    </div>
                    <div>
                        <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14.5, color: INK }}>{table.name}</div>
                        <div style={{ fontSize: 11.5, color: SLATE }}>{rows.length} record{rows.length === 1 ? "" : "s"}</div>
                    </div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <div style={{ position: "relative" }}>
                        <Search size={14} style={{ position: "absolute", left: 11, top: 10, color: SLATE_LT }} />
                        <input
                            placeholder="Search records…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ padding: "8px 12px 8px 32px", borderRadius: 9, border: `1px solid ${BORDER}`, fontSize: 13, width: 200, outline: "none", fontFamily: FONT_BODY }}
                        />
                    </div>
                    <IconBtn icon={Plus} label="Add record" tone="primary" onClick={onAdd} />
                </div>
            </div>

            {/* grid */}
            <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden" }}>
                {filtered.length === 0 ? (
                    <div style={{ padding: "60px 20px", textAlign: "center" }}>
                        <div style={{ width: 52, height: 52, borderRadius: 14, background: SURFACE, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                            <Inbox size={22} style={{ color: SLATE_LT }} />
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: INK, marginBottom: 4 }}>
                            {rows.length === 0 ? "No records yet" : "No matches"}
                        </div>
                        <div style={{ fontSize: 13, color: SLATE, marginBottom: 18 }}>
                            {rows.length === 0 ? "Add the first record to get started." : "Try a different search term."}
                        </div>
                        {rows.length === 0 && <IconBtn icon={Plus} label="Add record" tone="primary" onClick={onAdd} />}
                    </div>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
                            <thead>
                                <tr style={{ background: "#FAF8F3" }}>
                                    {table.listColumns.map((c) => (
                                        <th key={c} style={{ textAlign: "left", padding: "11px 16px", fontSize: 11.5, fontWeight: 700, color: INK, borderBottom: `1px solid ${BORDER}`, whiteSpace: "nowrap" }}>{c}</th>
                                    ))}
                                    <th style={{ textAlign: "right", padding: "11px 16px", fontSize: 11.5, fontWeight: 700, color: INK, borderBottom: `1px solid ${BORDER}` }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((row) => (
                                    <tr key={row[table.idField]} style={{ borderBottom: `1px solid ${BORDER}` }}>
                                        {table.listColumns.map((c) => (
                                            <td key={c} style={{ padding: "11px 16px" }}>{renderCell(c, row)}</td>
                                        ))}
                                        <td style={{ padding: "11px 16px" }}>
                                            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                                                <IconBtn icon={Pencil} label="Edit" tone="gold" size="sm" onClick={() => onEdit(row)} />
                                                <IconBtn icon={Trash2} label="Delete" tone="danger" size="sm" onClick={() => onDelete(row)} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

/* ============================================================
   Main page
============================================================ */
export default function DatabaseExplorer() {
    const SCHEMA = [];
    console.log(SCHEMA)
    const [tables,setTables] = useState(SCHEMA)
    const [data, setData] = useState(SEED_DATA);
    const [view, setView] = useState("list");
    const [activeTableName, setActiveTableName] = useState(null);
    const [search, setSearch] = useState("");

    const [schemaModalTable, setSchemaModalTable] = useState(null);
    const [formModal, setFormModal] = useState(null); // { mode, table, row }
    const [deleteTarget, setDeleteTarget] = useState(null); // { table, row }

    const activeTable = tables?.find((t) => t.name === activeTableName);

    const filteredTables = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return tables;
        return tables?.filter((t) => t.name.toLowerCase().includes(q));
    }, [search,tables]);

    const openTable = (name) => { setActiveTableName(name); setView("data"); };
    const backToList = () => { setView("list"); setActiveTableName(null); };

    const handleSave = (values) => {
        const { table, mode, row } = formModal;
        setData((prev) => {
            const rows = prev[table.name];
            if (mode === "add") {
                const idField = table.idField;
                const nextId = rows.length ? Math.max(...rows.map((r) => r[idField])) + 1 : 1;
                const newRow = { ...values, [idField]: nextId, CreatedDate: new Date().toISOString().slice(0, 10) };
                return { ...prev, [table.name]: [...rows, newRow] };
            }
            return {
                ...prev,
                [table.name]: rows.map((r) => (r[table.idField] === row[table.idField] ? { ...r, ...values } : r)),
            };
        });
        setFormModal(null);
    };

    const handleDelete = () => {
        const { table, row } = deleteTarget;
        setData((prev) => ({
            ...prev,
            [table.name]: prev[table.name].filter((r) => r[table.idField] !== row[table.idField]),
        }));
        setDeleteTarget(null);
    };

    const getTable = async () => {
        try {
            const res = await getTables();
            console.log(res.data.data)
            if (res.data.data) {
                // SCHEMA.push(res.data.data)
                setTables(res.data.data)
            }
        } catch (err) {

        }
    }

    useEffect(() => {

        getTable();
    }, [])

    return (
        <div style={{ minHeight: "100vh", background: SURFACE, fontFamily: FONT_BODY, color: INK }}>
            <style>{`
       @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap");
        * { box-sizing: border-box; }
        input:focus, select:focus { border-color: #C9A05C !important; box-shadow: 0 0 0 3px rgba(201,160,92,0.15); }
      `}</style>

            <div style={{ margin: "0 auto", padding: "20px 20px 48px" }}>
                {/* top identity bar */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 2, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 20 }}>
                        <span style={{ color: INK }}>CAL</span>
                        <span style={{ backgroundImage: GOLD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>SHOP</span>
                    </div>
                    <div style={{ fontSize: 12, color: SLATE_LT, fontWeight: 500 }}>Internal Tooling · Database Explorer</div>
                </div>

                {view === "list" && (
                    <>
                        {/* banner */}
                        <div style={{
                            background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 18, padding: "22px 24px",
                            display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 22,
                        }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                                <div style={{ width: 46, height: 46, borderRadius: 12, backgroundImage: GOLD, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    <Database size={20} style={{ color: "#fff" }} />
                                </div>
                                <div>
                                    <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", backgroundImage: GOLD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                                        Database
                                    </div>
                                    <div style={{ fontWeight: 800, fontSize: 22, color: INK, marginTop: 2, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                        cal_fixture
                                        <span style={{ fontSize: 12, fontWeight: 600, color: SLATE, background: "#FAF8F3", border: `1px solid ${BORDER}`, borderRadius: 20, padding: "2px 10px" }}>
                                            {tables.length} tables
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                                <div style={{ position: "relative" }}>
                                    <Search size={14} style={{ position: "absolute", left: 11, top: 11, color: SLATE_LT }} />
                                    <input
                                        placeholder="Search tables…"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        style={{ padding: "9px 14px 9px 32px", borderRadius: 9, border: `1px solid ${BORDER}`, fontSize: 13.5, width: 220, outline: "none", fontFamily: FONT_BODY }}
                                    />
                                </div>
                                <IconBtn icon={RefreshCw} label="Refresh" onClick={() => setSearch("")} />
                            </div>
                        </div>

                        {/* table list */}
                        <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden" }}>
                            <div style={{ overflowX: "auto" }}>
                                {tables.length>0 &&
                                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
                                    <thead>
                                        <tr style={{ background: "#FAF8F3" }}>
                                            {["Table", "Primary Key", "Columns", "Rows (est.)"].map((h) => (
                                                <th key={h} style={{ textAlign: h === "Table" ? "left" : "center", padding: "12px 18px", fontSize: 11.5, fontWeight: 700, color: INK, borderBottom: `1px solid ${BORDER}` }}>{h}</th>
                                            ))}
                                            <th style={{ textAlign: "right", padding: "12px 18px", fontSize: 11.5, fontWeight: 700, color: INK, borderBottom: `1px solid ${BORDER}` }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredTables?.map((t) => (
                                            <tr
                                                key={t.name}
                                                style={{ borderBottom: `1px solid ${BORDER}`, cursor: "pointer" }}
                                                onClick={() => openTable(t.name)}
                                                onMouseEnter={(e) => (e.currentTarget.style.background = "#FBF9F4")}
                                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                                            >
                                                <td style={{ padding: "13px 18px" }}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                        <div style={{ width: 30, height: 30, borderRadius: 8, backgroundImage: GOLD, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                                            <Table2 size={13} style={{ color: "#fff" }} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: 700, fontSize: 13, color: INK }}>{t.name}</div>
                                                            <div style={{ fontSize: 11.5, color: SLATE }}>{t.schema}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: "13px 18px", textAlign: "center" }}>
                                                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontFamily: FONT_MONO, color: GOLD_TEXT, fontWeight: 600 }}>
                                                        <KeyRound size={11} /> {t.primaryKey}
                                                    </span>
                                                </td>
                                                <td style={{ padding: "13px 18px", textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700 }}>{t?.columns?.length}</td>
                                                <td style={{ padding: "13px 18px", textAlign: "center", fontFamily: FONT_MONO, color: data[t.name]?.length > 0 ? INK : SLATE_LT }}>{data[t.name]?.length}</td>
                                                <td style={{ padding: "13px 18px" }} onClick={(e) => e.stopPropagation()}>
                                                    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                                                        <IconBtn icon={Eye} label="Schema" size="sm" onClick={() => setSchemaModalTable(t)} />
                                                        <IconBtn icon={Layers} label="View data" tone="gold" size="sm" onClick={() => openTable(t.name)} />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>}
                            </div>
                        </div>
                    </>
                )}

                {view === "data" && activeTable && (
                    <DataView
                        table={activeTable}
                        rows={data[activeTable.name]}
                        refData={data}
                        onBack={backToList}
                        onAdd={() => setFormModal({ mode: "add", table: activeTable, row: null })}
                        onEdit={(row) => setFormModal({ mode: "edit", table: activeTable, row })}
                        onDelete={(row) => setDeleteTarget({ table: activeTable, row })}
                    />
                )}
            </div>

            <SchemaModal open={Boolean(schemaModalTable)} table={schemaModalTable} onClose={() => setSchemaModalTable(null)} />

            <RecordFormModal
                open={Boolean(formModal)}
                mode={formModal?.mode}
                table={formModal?.table}
                row={formModal?.row}
                refData={data}
                onClose={() => setFormModal(null)}
                onSave={handleSave}
            />

            <DeleteModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                label={deleteTarget ? `${deleteTarget.table.name} #${deleteTarget.row[deleteTarget.table.idField]}` : ""}
            />
        </div>
    );
}
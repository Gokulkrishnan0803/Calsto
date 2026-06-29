import React, { useEffect, useState, useRef } from "react";
import {
    Drawer,
    Form,
    Input,
    Button,
    Divider,
    Typography,
    Space,
    Tag,
    Card,
    Row,
    Col,
    Grid,
    Select, message,
    Modal,
    Descriptions,
    Alert,
    Statistic,
    Timeline,
    Badge,
    Table
} from "antd";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Alarm, Project, Views } from "../../../../container/src/service/api";
import LotScreen from "./LotScreen";
import ProjectDetails from "./ProjectDet";
import Navbar from "./Navbar";
import { useLocation } from "react-router-dom";
import { getFixtureData, setSetup, updateFixId, updateFixtureData, updateFixtureStatus } from "../../services/api";
import {
    PlusOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    FolderOutlined,
    AppstoreOutlined,
    DatabaseOutlined,
    ToolOutlined,
    UserOutlined,
    FileTextOutlined,
    HistoryOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    CalendarOutlined,
    UsergroupDeleteOutlined,
    CommentOutlined,
    EnvironmentOutlined,
    CloseOutlined,
    InfoCircleOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    Tooltip,

} from "recharts";
import NonFixture from "./Non-Fixture";


const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
    AllCommunityModule,

]);
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import autoTable from "jspdf-autotable";


export default function Design() {
    const screens = useBreakpoint();
    const isMobile = !screens.md;
    const navigate = useNavigate();
    const [data, setData] = useState([]);
    const [allData, setAllData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [originalData, setOriginalData] = useState([]);
    const [editedRows, setEditedRows] = useState({});
    const gridRef = useRef();
    const [form] = Form.useForm();

    const [columnDefs, setColumnDefs] = useState([]);

    // const [selectedRow, setSelectedRow] = useState(null);
    const [rowCount, setRowCount] = useState(0);
    const [selected, setSelected] = useState(null);
    const [searchText, setSearchText] = useState("");
    const location = useLocation();
    const [showForm, setShowForm] = useState(false);
    const viewsName = location.state?.viewsName;
    const projectDetails = location.state?.projectDetails;
    const [windowHeight, setWindowHeight] = useState(
        window.innerHeight
    );
    const [activeStatus, setActiveStatus] = useState("All");
    const [previewOpen, setPreviewOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [setupData, setSetupData] = useState([])
    const [requestDetails, setRequestDetails] = useState({});
    const [pdfs, setPdf] = useState(false)
    const [IsEnable, setIsEnable] = useState(false)
    const [selectedAssign, setSelectedAssign] = useState({});
    const username = sessionStorage.getItem("username")?.trim();
    const role = sessionStorage.getItem("role")?.trim();

    const handleRowClick = (params) => {
        console.log(params)
        setSelectedRow(params.data);
        // setPreviewOpen(true);
        getFixtureSetup(params?.data?.GID)
    };

    const hasFetched = useRef(false);

    const pdfRef = useRef(null);
    useEffect(() => {
        const handleResize = () => {
            setWindowHeight(window.innerHeight);
        };

        window.addEventListener("resize", handleResize);

        return () =>
            window.removeEventListener(
                "resize",
                handleResize
            );
    }, []);

    const getFilterType = (key) => {
        const lowerKey = key.toLowerCase();

        if (
            lowerKey.includes("id") ||
            lowerKey.includes("qty") ||
            lowerKey.includes("quantity")
        ) {
            return "agNumberColumnFilter";
        }

        if (
            lowerKey.includes("date") ||
            lowerKey.includes("time")
        ) {
            return "agDateColumnFilter";
        }

        return "agTextColumnFilter";
    };


    const statusTabs = [
        "All",
        "Raised",
        "Accepted"
    ];

    const handleStatusFilter = (status) => {
        setActiveStatus(status);

        let filtered = [];

        if (status === "All") {
            filtered = allData;
        }
        else if (status === "Raised") {
            filtered = allData.filter(
                (row) =>
                    String(row.NewFixture || "")
                        .trim()
                        .toLowerCase() === "raised"
            );
        }
        else if (status === "Accepted") {
            filtered = allData.filter((row) =>
                String(row.NewFixture || "")
                    .trim()
                    .toLowerCase() === "accepted"
            );
        }

        setFilteredData(filtered);
        setRowCount(filtered.length);
    };


    const fetchFixtureData = async () => {
        try {
            console.log(role)
            const res = await getFixtureData();
            let fixtureData = res.data?.data || [];

            setData(res.data?.data);
            setAllData(res.data?.data);
            setFilteredData(res.data?.data);

            if (fixtureData.length > 0) {
                const requiredKeys = [
                    "GID"
                    , "Customer"
                    , "PartName"
                    , "FixtureOwner"
                    , "CustomerPONumber"
                    // , "VolumePerDay"
                    // , "CycleTimePerPart"
                    // , "PrimaryMachine"
                    , "ProjectOwner"
                    // , "ProductionTeam"
                    // , "QualityTeam"
                    // , "FoundryTeam"
                    // , "ToolingTeam"
                    , "SampleLocation"
                    // , "ProductionLocation"
                    // , "RequestedBy"
                    // , "ApprovedBy"
                    , "DesignRequiredDate"
                    // , "FixtureRequiredDate"
                    , "SampleSubmissionDate"
                    // , "Status"
                    , "TotalNewFixtures"
                    , "TotalDuplication"
                    , "NetFixtures"
                    // , "CreatedDate"
                    , "NewFixture"
                ];
                const columnNames = {
                    GID: "GID",
                    Customer: "Customer",
                    PartName: "Part Name",
                    FixtureOwner: "Fixture Owner",
                    CustomerPONumber: "PO Number",
                    ProjectOwner: "Project Owner",
                    SampleLocation: "Sample Location",
                    DesignRequiredDate: "Design Required Date",
                    SampleSubmissionDate: "Sample Submission Date",
                    TotalNewFixtures: "New Fixtures",
                    TotalDuplication: "Duplicate Fixtures",
                    NetFixtures: "Net Fixtures",
                    NewFixture: "Status",
                };
                const columnWidths = {
                    GID: 60,
                    Customer: 200,
                    PartName: 250,
                    FixtureOwner: 180,
                    CustomerPONumber: 180,
                    ProjectOwner: 180,
                    SampleLocation: 180,
                    DesignRequiredDate: 180,
                    SampleSubmissionDate: 180,
                    TotalNewFixtures: 140,
                    TotalDuplication: 150,
                    NetFixtures: 140,
                    NewFixture: 120,
                };
                const dynamicCols = requiredKeys.map(
                    (key) => ({
                        field: key, // API/Database field name

                        headerName: columnNames[key] || key, // UI display name
                        width: columnWidths[key] || 180,
                        sortable: true,
                        filter: getFilterType(key),
                        floatingFilter: true,
                        resizable: true,
                        cellStyle: (params) => {
                            const baseStyle = {
                                fontSize: "16px",
                                fontWeight: "500",
                            };

                            if (key === "NewFixture") {
                                switch (params?.value) {
                                    case "Raised":
                                        return {
                                            ...baseStyle,
                                            color: "orange",
                                            fontWeight: "bold",
                                        };

                                    case "Rejected":
                                        return {
                                            ...baseStyle,
                                            color: "red",
                                            fontWeight: "bold",
                                        };

                                    case "Accepted":
                                        return {
                                            ...baseStyle,
                                            color: "green",
                                            fontWeight: "bold",
                                        };
                                    case "Assign":
                                        return {
                                            ...baseStyle,
                                            color: "blue",
                                            fontWeight: "bold",
                                        };

                                    default:
                                        return baseStyle;
                                }
                            }

                            return baseStyle;
                        },
                        flex: 1,

                        valueFormatter: (params) => {
                            if (
                                key
                                    .toLowerCase()
                                    .includes("date") 
                             
                            ) {
                                return params.value
                                    
                            }

                            return (
                                params.value ?? ""
                            );
                        },
                    })
                );

                dynamicCols.push({
                    headerName: "Action",
                    field: "action",
                    width: 100,
                    cellStyle: {
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    },
                    cellRenderer: (params) => {
                        const { NewFixture } = params.data;

                        return (
                            <Space>


                                   

                                {NewFixture === "Rejected" ? 
                                    <Button
                                        size="small"
                                        style={{
                                            backgroundColor: "#ff4d4f", // Red
                                            borderColor: "#ff4d4f",
                                            color: "#fff",
                                        }}
                                    >
                                        Rejected
                                    </Button>
                                :
                             <Button
                                        size="small"
                                        icon={ <InfoCircleOutlined style={{ fontSize: '16px', color: '#1890ff' }} />}
                                        style={{
                                            // backgroundColor: "#52c41a", // Green
                                            // borderColor: "#52c41a",
                                            color: "#000",
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedRow(params.data);
                                            setPreviewOpen(true);
                                            form.setFieldsValue(params.data);
                                        }}
                                    >
                                        View
                                    </Button>}


                               

                            </Space>
                        );
                    }
                });
                setColumnDefs(dynamicCols);
            }
        } catch (err) {
            message.error("Failed to fetch data");
        }
    };

    useEffect(() => {
        fetchFixtureData();
    }, []);

    const getFixtureSetup = async (id) => {
        try {
            const setup = await setSetup({ id });

            console.log(setup.data.setupData);
            console.log(setup.data.requestDetails);

            setSetupData(setup.data.setupData);
            setRequestDetails(setup.data.requestDetails);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAssign = async (record, value, setupId) => {
        try {
            if (selectedRow.NewFixture != "Accepted") {
                message.error("Fixture Need to Accept")
                return
            }
            const updateAssign = await updateFixtureData({ assign: value, setupId: record.FixtureSetupId })
            if (updateAssign?.data.message) {
                message.success("Fixture Assigned successfully")
                setSetupData(prev =>
                    prev.map(item =>
                        item.FixtureSetupId === record.FixtureSetupId
                            ? { ...item, Assign: value }
                            : item
                    )
                );
                updateStatus(selectedRow.GID, "Scheduled")
                setIsEnable(true)
            }
        } catch (err) {

        }
    }

    const columns = [
        {
            title: "Fixture ID",
            dataIndex: "FixtureID",
            key: "FixtureID",
        },
        {
            title: "GID",
            dataIndex: "GID",
            key: "GID",
        },
        {
            title: "Machine Type",
            dataIndex: "MachineType",
            key: "MachineType",
        },
        {
            title: "Machine Name",
            dataIndex: "MachineName",
            key: "MachineName",
        },
        {
            title: "Fixture Type",
            dataIndex: "FixtureType",
            key: "FixtureType",
        },
        {
            title: "Total Fixtures",
            dataIndex: "TotalFixtureRequired",
            key: "TotalFixtureRequired",
        },
        {
            title: "New Fixtures",
            dataIndex: "NewFixtures",
            key: "NewFixtures",
        },
        {
            title: "Duplication",
            dataIndex: "Duplication",
            key: "Duplication",
        },

        // Assign Column
        {
            title: "Assign",
            key: "assign",
            render: (_, record) => (
                <Select
                    placeholder="Select User"
                    value={selectedAssign[record.FixtureSetupId] ?? record.Assign}
                    onChange={(value) =>
                        setSelectedAssign((prev) => ({
                            ...prev,
                            [record.FixtureSetupId]: value,
                        }))
                    }
                    disabled={selectedRow.NewFixture != "Accepted"}
                >
                    <Select.Option value="John">John</Select.Option>
                    <Select.Option value="David">David</Select.Option>
                    <Select.Option value="Arun">Arun</Select.Option>
                </Select>
            ),
        },


        // {
        //     title: "Edit",
        //     key: "edit",
        //     render: (_, record) => (
        //         <Button
        //             type="primary"
        //             size="small"
        //             disabled={
        //                 selectedRow?.NewFixture !== "Assign" || !record.Assign
        //             }
        //             // onClick={() => handleEdit(record)}
        //         >
        //             Edit
        //         </Button>
        //     ),
        // },

        // Save Column
        {
            title: "Save",
            key: "save",
            render: (_, record) => {
                const selectedValue = selectedAssign[record.FixtureSetupId];

                return (
                    <Button
                        type="primary"
                        size="small"
                        disabled={!selectedValue || selectedValue === record.Assign}
                        onClick={() =>
                            handleAssign(record, selectedValue)
                        }
                    >
                        Save
                    </Button>
                );
            },
        }
    ];


    const onGridReady = (params) => {
        setRowCount(params.api.getDisplayedRowCount());
    };

    const onFilterChanged = (params) => {
        setRowCount(params.api.getDisplayedRowCount());
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Completed":
                return "success";
            case "In Progress":
                return "processing";
            case "Review":
                return "warning";
            case "On Hold":
                return "default";
            case "Cancelled":
                return "error";
            default:
                return "blue";
        }
    };

    const handleSubmit = async (values) => {
        try {
            const payload = {
                id: selectedRow?.Id,
                status: values.status,
                remark: values.remark,
                designer: values.designer,
                draftsman: values.draftsman,
            };
            await updateFixtureStatus(payload)
            message.success("Fixture updated successfully");
            setShowForm(false);

            fetchFixtureData();


        } catch (err) {
            console.log(err);
            message.error(err);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            if (status == "Assign") {
                if (selectedRow.NewFixture != "Accepted") {
                    message.error("Not Accepted")
                    return
                }
                else {
                    const res = await updateFixId({ data: id, status: status })
                    console.log(res?.data?.data)
                    if (res?.data?.success) {
                        message.success("Fixture status updated successfully");

                        setSelectedRow(prev => ({
                            ...prev,
                            NewFixture: "Assign",
                        }));

                        fetchFixtureData();
                        getFixtureSetup(selectedRow.GID);
                    }
                }

            } else {
                const res = await updateFixId({ data: id, status: status })
                console.log(res?.data?.data)
                if (res?.data?.success) {
                    message.success("Fixture status updated successfully");
                    setPdf(true)
                    fetchFixtureData();
                    setPreviewOpen(false)
                }
            }

        } catch (err) {
            message.error(err?.message || "Something went wrong");
        }
    }

    const downloadPDF = () => {
        const doc = new jsPDF("p", "mm", "a4");

        // ===== HEADER =====
        // Logo (PNG/JPG)
        // doc.addImage(logoBase64, "PNG", 10, 8, 20, 20);

        doc.setFontSize(18);
        doc.setTextColor(0, 59, 130);
        doc.text("Fixture Request Report", 35, 15);

        doc.setFontSize(10);

        const currentDate = new Date();

        doc.text(
            `Generated: ${currentDate.toLocaleDateString()} ${currentDate.toLocaleTimeString()}`,
            35,
            22
        );

        doc.line(10, 30, 200, 30);

        // ===== BASIC INFO =====
        doc.setFontSize(12);

        doc.text(`GID : ${selectedRow.GID}`, 10, 40);
        doc.text(`Customer : ${selectedRow.Customer}`, 10, 48);
        doc.text(`Status : ${selectedRow.NewFixture}`, 10, 56);

        // ===== FIXTURE SUMMARY =====
        autoTable(doc, {
            startY: 65,
            head: [["Field", "Value"]],
            body: [
                ["Part Name", selectedRow.PartName],
                ["Fixture Owner", selectedRow.FixtureOwner],
                ["PO Number", selectedRow.CustomerPONumber],
                ["Primary Machine", selectedRow.PrimaryMachine],
                ["Project Owner", selectedRow.ProjectOwner],
                ["Volume Per Day", selectedRow.VolumePerDay],
                ["Cycle Time", selectedRow.CycleTimePerPart],
                ["Production Team", selectedRow.ProductionTeam],
                ["Quality Team", selectedRow.QualityTeam],
                ["Foundry Team", selectedRow.FoundryTeam],
                ["Tooling Team", selectedRow.ToolingTeam],
                ["Production Location", selectedRow.ProductionLocation],
                ["Sample Location", selectedRow.SampleLocation],
                ["Design Required Date", selectedRow.DesignRequiredDate],
                ["Fixture Required Date", selectedRow.FixtureRequiredDate],
                ["Sample Submission Date", selectedRow.SampleSubmissionDate],
                ["Total New Fixtures", selectedRow.TotalNewFixtures],
                ["Total Duplication", selectedRow.TotalDuplication],
                ["Requested By", selectedRow.RequestedBy],
                ["Approved By", selectedRow.ApprovedBy],
            ],
            styles: {
                overflow: "linebreak",
                cellWidth: "wrap",
            },
            headStyles: {
                fillColor: [0, 59, 130],
            },
        });
        // ===== SETUP TABLE =====
        const fixtureSetupY = doc.lastAutoTable.finalY + 8;

        doc.setFontSize(14);
        doc.setTextColor(0, 59, 130);
        doc.text("Fixture Setup", 14, fixtureSetupY);

        const columns = Object.keys(setupData[0] || {});

        autoTable(doc, {
            startY: fixtureSetupY + 5,
            head: [columns],
            body: setupData.map(row =>
                columns.map(col =>
                    row[col] === null || row[col] === undefined
                        ? ""
                        : String(row[col])
                )
            ),
            headStyles: {
                fillColor: [0, 59, 130],
            },
            styles: {
                fontSize: 7,
                cellWidth: "wrap",
            },
            tableWidth: "auto",
            margin: { left: 5, right: 5 },
        });
        const partDetailsY = doc.lastAutoTable.finalY + 8;

        doc.setFontSize(14);
        doc.setTextColor(0, 59, 130);
        doc.text("Part Details", 14, partDetailsY);



        const column = Object.keys(requestDetails[0] || {});

        autoTable(doc, {
            startY: partDetailsY + 5,
            head: [column],
            body: requestDetails.map(row =>
                column.map(col =>
                    row[col] === null || row[col] === undefined
                        ? ""
                        : String(row[col])
                )
            ),
            headStyles: {
                fillColor: [0, 59, 130],
            },
            styles: {
                fontSize: 7,
                cellWidth: "wrap",
            },
            tableWidth: "auto",
            margin: { left: 5, right: 5 },
        });

        // ===== FOOTER =====
        const pages = doc.internal.getNumberOfPages();

        for (let i = 1; i <= pages; i++) {
            doc.setPage(i);

            doc.setFontSize(9);

            doc.text(
                `Page ${i} of ${pages}`,
                180,
                290
            );
        }

        doc.save(`Fixture-${selectedRow.GID}.pdf`);
    };


    return (
        <div style={{ padding: 10 }}>
            <div style={{ display: 'flex', gap: 15 }}>
                <div>
                    <h2>Enquiry</h2>
                </div>
                <div
                    style={{
                        display: "inline-flex",
                        background: "#f5f5f5",
                        borderRadius: 16,
                    }}
                >
                    {statusTabs.map((status) => (
                        <button
                            key={status}
                            onClick={() => handleStatusFilter(status)}
                            style={{
                                border: "none",
                                cursor: "pointer",
                                padding: "5px 20px",
                                borderRadius: 12,
                                fontSize: 16,
                                fontWeight:
                                    activeStatus === status
                                        ? 600
                                        : 500,
                                background:
                                    activeStatus === status
                                        ? "#fff"
                                        : "transparent",
                                color:
                                    activeStatus === status
                                        ? "#000"
                                        : "#1e3a5f",
                                boxShadow:
                                    activeStatus === status
                                        ? "0 2px 8px rgba(0,0,0,0.08)"
                                        : "none",
                                transition: "all 0.2s ease",
                            }}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>
            <div
                style={{
                    marginBottom: 10,
                    fontWeight: 600,
                    color: "#666",
                }}
            >
                Showing {rowCount} Records
            </div>
            <div className="grid-card"
                style={{
                }}
            >
                <div
                    className="ag-theme-alpine custom-grid"
                    style={{
                        height: `calc(${windowHeight}px - 120px)`,
                    }}
                >

                    <AgGridReact
                        rowData={filteredData}
                        columnDefs={columnDefs}
                        rowSelection="single"
                        autoSizePadding={10}
                        onRowClicked={handleRowClick}
                        rowHeight={38}
                        headerHeight={42}
                        headerFontWeight={600}
                        floatingFiltersHeight={30}
                        pagination={true}
                        paginationPageSize={50}

                    />
                </div>



                {/* Grid */}

                {/* <div
                    className="ag-theme-alpine custom-grid"
                    style={{
                        width: "100%",
                        transition: "all 0.35s ease",
                        height: "100vh"
                    }}
                >
                    <AgGridReact
                        rowData={data}
                        columnDefs={columnDefs}
                        rowSelection="single"
                        onRowClicked={(params) => {
                            params.node.setSelected(true);
                        }}
                    />
                </div>

                {/* Sliding Form */}

                {previewOpen && selectedRow && (
                    <div className="review-overlay" ref={pdfRef}>

                        <Button
                            type="text"
                            icon={<CloseOutlined />}
                            onClick={() => setPreviewOpen(false)}
                            style={{
                                position: "absolute",
                                top: 20,
                                right: 20,
                                zIndex: 1000,
                                fontSize: "20px",
                                width: 40,
                                height: 40,
                                borderRadius: "50%",
                                background: "#fff",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                            }}
                        />

                        <div className="review-header-card">

                            {/* TOP SECTION */}
                            <div className="review-header-top">

                                <div className="review-header-left">
                                    <div className="review-icon-circle">
                                        <ToolOutlined />
                                    </div>

                                    <div>
                                        <div className="review-title">
                                            {selectedRow.GID}
                                        </div>

                                        <div className="review-subtitle">
                                            {selectedRow.Customer}
                                        </div>
                                    </div>
                                </div>
                                <div className="summary-item">
                                    <div className="icon-box green">
                                        <UserOutlined />
                                    </div>

                                    <div>
                                        <div className="label" style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
                                            Requested By
                                        </div>

                                        <div className="" style={{ color: 'white', fontWeight: 'bold', fontSize: 15 }}>
                                            {selectedRow.RequestedBy}
                                        </div>
                                    </div>
                                </div>

                                <div className="summary-item" >
                                    <div className="icon-box blue">
                                        <FileTextOutlined />
                                    </div>

                                    <div>
                                        <div className="label" style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
                                            Status
                                        </div>
                                        <div
                                            className="status-pill"
                                            style={{
                                                backgroundColor:
                                                    selectedRow?.NewFixture?.toLowerCase() === "raised"
                                                        ? "#fff7e6"
                                                        : selectedRow?.NewFixture?.toLowerCase() === "rejected"
                                                            ? "#fff1f0"
                                                            : "#f6ffed",
                                                color:
                                                    selectedRow?.NewFixture?.toLowerCase() === "raised"
                                                        ? "#fa8c16"
                                                        : selectedRow?.NewFixture?.toLowerCase() === "rejected"
                                                            ? "#ff4d4f"
                                                            : "#52c41a",
                                                border: `1px solid ${selectedRow?.NewFixture?.toLowerCase() === "raised"
                                                    ? "#fa8c16"
                                                    : selectedRow?.NewFixture?.toLowerCase() === "rejected"
                                                        ? "#ff4d4f"
                                                        : "#52c41a"
                                                    }`,
                                            }}
                                        >
                                            ● {selectedRow?.NewFixture?.toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* BOTTOM SECTION */}
                            <div className="review-stats">

                                <div className="stat-item">
                                    <div className="stat-icon orange">
                                        <AppstoreOutlined />
                                    </div>

                                    <div>
                                        <div className="stat-value orange-text">
                                            {selectedRow.TotalNewFixtures}
                                        </div>

                                        <div className="stat-label">
                                            NEW FIXTURES
                                        </div>
                                    </div>
                                </div>

                                <div className="stat-divider" />

                                <div className="stat-item">
                                    <div className="stat-icon blue">
                                        <ToolOutlined />
                                    </div>

                                    <div>
                                        <div className="stat-value blue-text">
                                            {selectedRow.NetFixtures}
                                        </div>

                                        <div className="stat-label">
                                            NET FIXTURES
                                        </div>
                                    </div>
                                </div>

                            </div>

                        </div>

                        {/* Main Container */}
                        <div className="review-body">

                            <Row gutter={24} style={{ marginTop: 16 }}>

                                {/* LEFT SECTION */}
                                <Col span={12}>
                                    <Card
                                        title={
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <ToolOutlined
                                                    style={{
                                                        color: "#003b82",
                                                        fontSize: 30,
                                                        marginRight: 12,
                                                    }}
                                                />
                                                <span
                                                    style={{
                                                        fontSize: 18,
                                                        fontWeight: 600,
                                                        color: "#003b82",
                                                    }}
                                                >
                                                    Fixture Summary
                                                </span>
                                            </div>
                                        }
                                        headStyle={{
                                            backgroundColor: "#c0d4ec",
                                            color: "#fff",
                                        }}
                                        className="section-card"
                                    >
                                        <table className="fixture-table"> <tbody> <tr> <td>Customer</td> <td>{selectedRow.Customer}</td> <td>Part Name</td> <td>{selectedRow.PartName}</td> </tr> <tr> <td>Fixture Owner</td> <td>{selectedRow.FixtureOwner}</td> <td>PO Number</td> <td>{selectedRow.CustomerPONumber}</td> </tr> <tr> <td>Primary Machine</td> <td>{selectedRow.PrimaryMachine}</td> <td>Project Owner</td> <td>{selectedRow.ProjectOwner}</td> </tr> <tr> <td>Volume Per Day</td> <td>{selectedRow.VolumePerDay}</td> <td>Cycle Time</td> <td>{selectedRow.CycleTimePerPart}</td> </tr> <tr> <td>Sample Location</td> <td>{selectedRow.SampleLocation}</td> <td>Production Location</td> <td>{selectedRow.ProductionLocation}</td> </tr> <tr> <td>Approved By</td> <td>{selectedRow.ApprovedBy}</td> <td>Status</td> <td> <Tag color="orange"> {selectedRow.NewFixture} </Tag> </td> </tr> <tr> <td>Total New Fixtures</td> <td style={{ color: "#fa8c16", fontWeight: 600 }}> {selectedRow.TotalNewFixtures} </td> <td>Total Duplication</td> <td style={{ color: "#722ed1", fontWeight: 600 }}> {selectedRow.TotalDuplication} </td> </tr> <tr> <td>Net Fixtures</td> <td style={{ color: "#1677ff", fontWeight: 600 }}> {selectedRow.NetFixtures} </td> <td>Created</td> <td> {new Date(selectedRow.CreatedDate).toLocaleString()} </td> </tr> </tbody> </table>
                                    </Card>
                                </Col>
                                <Col span={12}>

                                    <Row gutter={[16, 16]}>
                                        <Col span={12} style={{ display: "flex" }}>
                                            <Card
                                                style={{
                                                    width: "100%",
                                                    height: "100%",
                                                }}
                                                bodyStyle={{
                                                    height: "calc(100% - 57px)",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    justifyContent: "space-around",
                                                }}
                                                title={
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                        }}
                                                    >
                                                        <CalendarOutlined
                                                            style={{
                                                                color: "#003b82",
                                                                fontSize: 30,
                                                                marginRight: 12,
                                                            }}
                                                        />
                                                        <span
                                                            style={{
                                                                fontSize: 18,
                                                                fontWeight: 600,
                                                                color: "#003b82",
                                                            }}
                                                        >
                                                            Important Dates
                                                        </span>
                                                    </div>
                                                }
                                                headStyle={{
                                                    backgroundColor: "#c0d4ec",
                                                }}
                                                className="section-card"
                                            >
                                                <div className="date-item" style={{ gap: 5, display: 'flex' }}>
                                                    <div>
                                                        <Badge color="#1677ff" />
                                                    </div>
                                                    <div>
                                                        Design Required Date -
                                                        {new Date(
                                                            selectedRow.DesignRequiredDate
                                                        ).toLocaleDateString()}
                                                    </div>
                                                </div>

                                                <div className="date-item" style={{ gap: 5, display: 'flex' }}>
                                                    <div>
                                                        <Badge color="orange" />
                                                    </div>
                                                    <div>
                                                        Fixture Required Date -

                                                        {new Date(
                                                            selectedRow.FixtureRequiredDate
                                                        ).toLocaleDateString()}

                                                    </div>
                                                </div>

                                                <div className="date-item" style={{ gap: 5, display: 'flex' }}>
                                                    <div>
                                                        <Badge color="green" />
                                                    </div>
                                                    <div>
                                                        Sample Submission Date -

                                                        {new Date(
                                                            selectedRow.SampleSubmissionDate
                                                        ).toLocaleDateString()}

                                                    </div>
                                                </div>
                                            </Card>
                                        </Col>
                                        <Col span={12} style={{ width: '100%' }}>
                                            <Card
                                                title={
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                        }}
                                                    >
                                                        <UsergroupDeleteOutlined
                                                            style={{
                                                                color: "#003b82",
                                                                fontSize: 30,
                                                                marginRight: 12,
                                                            }}
                                                        />
                                                        <span
                                                            style={{
                                                                fontSize: 18,
                                                                fontWeight: 600,
                                                                color: "#003b82",
                                                            }}
                                                        >
                                                            Departments
                                                        </span>
                                                    </div>
                                                }
                                                headStyle={{
                                                    backgroundColor: "#c0d4ec",
                                                    color: "#fff",
                                                }}
                                                className="section-card"
                                            >
                                                <div className="dept-row">
                                                    <Tag color="blue" style={{ fontWeight: 'bold' }}>Production</Tag>
                                                    <span>{selectedRow.ProductionTeam}</span>
                                                </div>

                                                <div className="dept-row">
                                                    <Tag color="green" style={{ fontWeight: 'bold' }}>Quality</Tag>
                                                    <span>{selectedRow.QualityTeam}</span>
                                                </div>

                                                <div className="dept-row">
                                                    <Tag color="purple" style={{ fontWeight: 'bold' }}>Foundry</Tag>
                                                    <span>{selectedRow.FoundryTeam}</span>
                                                </div>

                                                <div className="dept-row">
                                                    <Tag color="orange" style={{ fontWeight: 'bold' }}>Tooling</Tag>
                                                    <span>{selectedRow.ToolingTeam}</span>
                                                </div>
                                            </Card>
                                        </Col>
                                        <Col span={12} style={{ display: "flex" }}>
                                            <Card
                                                title={
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                        }}
                                                    >
                                                        <CommentOutlined
                                                            style={{
                                                                color: "#003b82",
                                                                fontSize: 30,
                                                                marginRight: 12,
                                                            }}
                                                        />
                                                        <span
                                                            style={{
                                                                fontSize: 18,
                                                                fontWeight: 600,
                                                                color: "#003b82",
                                                            }}
                                                        >
                                                            Notes
                                                        </span>
                                                    </div>
                                                }
                                                headStyle={{
                                                    backgroundColor: "#c0d4ec",
                                                    color: "#fff",
                                                }}
                                                className="section-card"
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "16px",
                                                    }}
                                                >
                                                    <Card
                                                        className="summary-card new-fixture-card"
                                                        style={{ flex: 1 }}
                                                    >
                                                        <div className="stat-value orange-text" style={{ color: 'white' }}>
                                                            {selectedRow.TotalNewFixtures}
                                                        </div>

                                                        <div className="stat-label" style={{ color: 'white' }}>
                                                            NEW FIXTURES
                                                        </div>
                                                    </Card>
                                                    <Card
                                                        className="summary-card duplication-card"
                                                        style={{ flex: 1 }}
                                                    >
                                                        <div className="stat-value orange-text" style={{ color: 'white' }}>
                                                            {selectedRow.TotalDuplication}
                                                        </div>

                                                        <div className="stat-label" style={{ color: 'white' }}>
                                                            Duplication
                                                        </div>
                                                    </Card>



                                                    <Card
                                                        className="summary-card net-card"
                                                        style={{ flex: 1 }}
                                                    >
                                                        <div className="stat-value orange-text" style={{ color: 'white' }}>
                                                            {selectedRow.NetFixtures}
                                                        </div>

                                                        <div className="stat-label" style={{ color: 'white' }}>
                                                            NET FIXTURES
                                                        </div>
                                                    </Card>
                                                </div>
                                            </Card>
                                            
                                        </Col>
                                        <Col span={12} style={{ display: "flex" }}>
                                            <Card
                                                style={{
                                                    width: "100%",
                                                    height: "100%",
                                                }}
                                                bodyStyle={{
                                                    height: "calc(100% - 57px)",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    justifyContent: "space-around",
                                                }}
                                                title={
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                        }}
                                                    >
                                                        <EnvironmentOutlined
                                                            style={{
                                                                color: "#003b82",
                                                                fontSize: 30,
                                                                marginRight: 12,
                                                            }}
                                                        />
                                                        <span
                                                            style={{
                                                                fontSize: 18,
                                                                fontWeight: 600,
                                                                color: "#003b82",
                                                            }}
                                                        >
                                                            Location
                                                        </span>
                                                    </div>
                                                }
                                                headStyle={{
                                                    backgroundColor: "#c0d4ec",
                                                }}
                                                className="section-card"
                                            >
                                                <div className="date-item" style={{ gap: 5, display: 'flex' }}>

                                                    <div>
                                                        {/* Prouction Location - {selectedRow.ProductionLocation} */}
                                                        <div className="dept-row">
                                                            <Tag color="blue" style={{ fontWeight: 'bold' }}>Production Location</Tag>
                                                            <span>
                                                                - {selectedRow?.ProductionLocation?.charAt(0)?.toUpperCase()}
                                                                {selectedRow?.ProductionLocation?.slice(1)?.toLowerCase()}
                                                            </span>
                                                        </div>

                                                        <div className="dept-row">
                                                            <Tag color="purple" style={{ fontWeight: 'bold' }}>Sample Location</Tag>
                                                            <span>- {selectedRow?.SampleLocation?.charAt(0)?.toUpperCase()}
                                                                {selectedRow?.ProductionLocation?.slice(1)?.toLowerCase()}
                                                            </span>
                                                        </div>
                                                    </div>

                                                </div>

                                            </Card>
                                        </Col>
                                    </Row>
                                </Col>
                            </Row>
                            <Row gutter={24}>
                                <Col span={24}>
                                    <Card
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                        }}
                                        title={
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <CalendarOutlined
                                                    style={{
                                                        color: "#003b82",
                                                        fontSize: 30,
                                                        marginRight: 12,
                                                    }}
                                                />
                                                <span
                                                    style={{
                                                        fontSize: 18,
                                                        fontWeight: 600,
                                                        color: "#003b82",
                                                    }}
                                                >
                                                    Fixture Setup
                                                </span>
                                            </div>
                                        }
                                        headStyle={{
                                            backgroundColor: "#c0d4ec",
                                        }}
                                        className="section-card"
                                    >
                                        <Table
                                            columns={columns}
                                            dataSource={setupData}
                                            rowKey="FixtureSetupId"
                                            pagination={false}
                                            scroll={{ y: 300 }}   // Adjust height as needed
                                        />
                                    </Card>
                                </Col>
                            </Row>
                            {/* Notice */}
                            <div className="approval-footer">

                                <Alert
                                    showIcon
                                    type="info"
                                    message="Accepting this record will automatically update the master vault and trigger synchronization protocols."
                                />

                                <Space>
                                    <Button
                                        onClick={() =>
                                            setPreviewOpen(false)
                                        }
                                    >
                                        Cancel
                                    </Button>
                                    {selectedRow.NewFixture == "Raised" && role == "level1" &&
                                        <Button danger
                                            onClick={() => {
                                                form.setFieldsValue(selectedRow);
                                                // setShowForm(true);
                                                // setPreviewOpen(false);
                                                updateStatus(selectedRow.GID, 'Rejected')
                                            }}>
                                            Reject
                                        </Button>
                                    }

                                    {role == "level1" && selectedRow.NewFixture == "Raised" &&
                                        <Button
                                            type="primary"
                                            onClick={() => {
                                                form.setFieldsValue(selectedRow);
                                                // setShowForm(true);
                                                // setPreviewOpen(false);
                                                updateStatus(selectedRow.GID, 'Accepted')
                                            }}
                                        >
                                            Accept & Process
                                        </Button>
                                    }

                                    {/* {(role === "level1" || role === "level2") && selectedRow.NewFixture != "Rejected" && selectedRow.NewFixture != "Assign" && (
                                        <Button
                                            type="primary"
                                            onClick={() => {
                                                form.setFieldsValue(selectedRow);
                                                updateStatus(selectedRow.GID, "Assign");
                                            }}

                                        >
                                            Assign
                                        </Button>
                                    )} */}
                                    <Button
                                        type="default"
                                        onClick={downloadPDF}
                                        disabled={pdfs}
                                    >
                                        Download PDF
                                    </Button>
                                </Space>

                            </div>
                        </div>
                    </div>
                )}
                <div
                    style={{
                        width: showForm ? "200px" : "0px",
                        opacity: showForm ? 1 : 0,
                        transform: showForm
                            ? "translateX(0)"
                            : "translateX(100%)",
                        transition: "all 0.35s ease-in-out",
                        background: "#fff",
                        borderLeft: "1px solid #e8e8e8",
                        boxShadow: "-4px 0 20px rgba(0,0,0,0.08)",
                    }}
                >
                    <Drawer
                        open={showForm}
                        onClose={() => setShowForm(false)}
                        placement="right"
                        styles={{
                            body: {
                                padding: 0,
                                background: "#f5f7fb",
                            },
                        }}
                        title={null}
                    >
                        {/* Header */}
                        <div
                            style={{
                                padding: "24px",
                                background:
                                    "linear-gradient(135deg, #1677ff 0%, #4096ff 100%)",
                                color: "#fff",
                            }}
                        >
                            <Typography.Title
                                level={3}
                                style={{ color: "#fff", margin: 0 }}
                            >
                                Fixture Details
                            </Typography.Title>

                        </div>

                        <div style={{ padding: 20 }}>
                            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                                {/* Project Info */}
                                <Card
                                    size="small"
                                    title="📁 Project Information"
                                    style={{
                                        marginBottom: 16,
                                        borderRadius: 12,
                                    }}
                                >
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Form.Item
                                                label="Customer"
                                                name="customer"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={12}>
                                            <Form.Item
                                                label="Segment"
                                                name="segment"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={24}>
                                            <Form.Item
                                                label="Component Name"
                                                name="component_name"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Card>

                                {/* Fixture Info */}
                                <Card
                                    size="small"
                                    title="🔧 Fixture Information"
                                    style={{
                                        marginBottom: 16,
                                        borderRadius: 12,
                                    }}
                                >
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Form.Item
                                                label="Fixture Number"
                                                name="fixture_number"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={12}>
                                            <Form.Item
                                                label="Fixture Type"
                                                name="fixture_type"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={12}>
                                            <Form.Item
                                                label="Machine"
                                                name="machine"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={12}>
                                            <Form.Item
                                                label="Qty"
                                                name="qty"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Card>

                                {/* Team */}
                                <Card
                                    size="small"
                                    title="👥 Team Details"
                                    style={{
                                        marginBottom: 16,
                                        borderRadius: 12,
                                    }}
                                >
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Form.Item
                                                label="Designer"
                                                name="designer"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={12}>
                                            <Form.Item
                                                label="Draftsman"
                                                name="draftsman"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>

                                        <Col span={24}>
                                            <Form.Item
                                                label="Project Coordinator"
                                                name="project_co_ordinator"
                                            >
                                                <Input />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Card>

                                {/* Notes */}
                                <Card
                                    size="small"
                                    title="📝 Remarks"
                                    style={{
                                        marginBottom: 20,
                                        borderRadius: 12,
                                    }}
                                >
                                    <Form.Item
                                        label="Remarks"
                                        name="remark"
                                    >
                                        <Input.TextArea rows={5} />
                                    </Form.Item>
                                </Card>
                                <Card
                                    size="small"
                                    title="📝 Status"
                                    style={{
                                        marginBottom: 90,
                                        borderRadius: 12,
                                    }}
                                >

                                    <Form.Item
                                        label="Status"
                                        name="status"
                                        rules={[
                                            {
                                                required: true,
                                                message: "Please select status",
                                            },
                                        ]}
                                    >
                                        <Select
                                            placeholder="Select Status"
                                            size="large"
                                            options={[
                                                { label: "Pending", value: "Pending" },
                                                { label: "In Progress", value: "In Progress" },
                                                { label: "Review", value: "Review" },
                                                { label: "Completed", value: "Completed" },
                                                { label: "On Hold", value: "On Hold" },
                                                { label: "Cancelled", value: "Cancelled" },
                                            ]}
                                        />
                                    </Form.Item>
                                </Card>
                            </Form>
                        </div>

                        {/* Sticky Footer */}
                        <div
                            style={{
                                position: "absolute",
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: "#fff",
                                borderTop: "1px solid #eee",
                                padding: 16,
                                boxShadow: "0 -4px 12px rgba(0,0,0,0.05)",
                            }}
                        >
                            <Space style={{ width: "100%" }}>
                                <Button
                                    size="medium"
                                    style={{ flex: 1 }}
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="primary"
                                    size="medium"
                                    style={{ flex: 1 }}
                                    htmlType="submit"
                                    onClick={() => form.submit()}

                                >
                                    Save Changes
                                </Button>
                            </Space>
                        </div>
                    </Drawer>
                </div>
            </div>
        </div>

    );
}
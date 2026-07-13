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
    Table,
    Radio,
    DatePicker,
    TimePicker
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
import { createProposal, getFixtureData, setSetup, updateFix, updateFixId, updateFixtureData, updateFixtureStatus } from "../../services/api";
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
    InfoCircleOutlined,
    EditOutlined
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
import dayjs from "dayjs";

const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
    AllCommunityModule,

]);
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import autoTable from "jspdf-autotable";


export default function DesignAcceptance() {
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
    const [proposalHistory, setProposalHistory] = useState([]);
    const [editingProposal, setEditingProposal] = useState(null);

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
            const res = await setSetup();
            let fixtureData = res.data?.proposalDetails || [];
            console.log(fixtureData)
            setData(res.data?.proposalDetails);
            setAllData(res.data?.proposalDetails);
            setFilteredData(res.data?.proposalDetails);

            if (fixtureData.length > 0) {
                const requiredKeys = [
                    "GID",
                    // "FixtureID",
                    "PrimaryOP",
                    // "SecondaryOperations",
                    "FixtureType",
                    "MassProduction",
                    "NewFixtures",
                    "Duplication",
                    "TotalFixtureRequired",
                    // "ZeroClampOption",
                    // "CycleTime",
                    // "Remark",
                    // "ProcessPPT",
                    "MachineType",
                    "PalletSize",
                    "HydInputType",
                    "MachineName",
                    "IndexerHeadDetails",
                    "IndexerTailDetails",
                    "RefFixtureDetails",
                    // "OptionalDetails",
                    "InputCondition",
                    "ComponentLocationDiameter",
                    "RestingArea",
                    "ClampingArea",
                    "OperationDetails",
                    "NoOfPartInFixture",
                    "SpecialTool",
                    // "ToolDrawingPDF",
                    // "CreatedDate",
                    "Assign",
                    "SetupStatus",
                    // "AcceptedBy",
                    // "AcceptedDate",
                    // "AcceptanceRemarks"
                ];
                const columnNames = {
                    GID: "GID",
                    PrimaryOP: "Primary Operation",
                    SecondaryOperations: "Secondary Operations",
                    FixtureType: "Fixture Type",
                    MassProduction: "Mass Production",
                    NewFixtures: "New Fixtures",
                    Duplication: "Duplication",
                    TotalFixtureRequired: "Total Fixture Required",
                    ZeroClampOption: "Zero Clamp Option",
                    CycleTime: "Cycle Time",
                    Remark: "Remark",
                    // ProcessPPT: "Process PPT",
                    MachineType: "Machine Type",
                    PalletSize: "Pallet Size",
                    HydInputType: "Hydraulic Input Type",
                    MachineName: "Machine Name",
                    IndexerHeadDetails: "Indexer Head Details",
                    IndexerTailDetails: "Indexer Tail Details",
                    RefFixtureDetails: "Reference Fixture Details",
                    OptionalDetails: "Optional Details",
                    InputCondition: "Input Condition",
                    ComponentLocationDiameter: "Component Location Diameter",
                    RestingArea: "Resting Area",
                    ClampingArea: "Clamping Area",
                    OperationDetails: "Operation Details",
                    NoOfPartInFixture: "No. of Parts in Fixture",
                    SpecialTool: "Special Tool",
                    // ToolDrawingPDF: "Tool Drawing PDF",
                    // CreatedDate: "Created Date",
                    Assign: "Assigned To",
                    SetupStatus: "Setup Status",
                    // AcceptedBy: "Accepted By",
                    // AcceptedDate: "Accepted Date",
                    // AcceptanceRemarks: "Acceptance Remarks"
                };
                const columnWidths = {
                    GID: 80,
                    Customer: 270,
                    PartName: 100,
                    FixtureOwner: 30,
                    CustomerPONumber: 170,
                    SampleLocation: 130,
                    DesignRequiredDate: 150,
                    SampleSubmissionDate: 150,
                    TotalNewFixtures: 120,
                    TotalDuplication: 100,
                    NetFixtures: 120,
                    NewFixture: 120,
                };
                const dynamicCols = requiredKeys.map(
                    (key) => ({
                        field: key, // API/Database field name

                        headerName: columnNames[key] || key, // UI display name
                        width: columnWidths[key],
                        minWidth: columnWidths[key],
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
                    width: 180,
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
                                    <>
                                        <Button
                                            size="small"
                                            icon={<PlusOutlined style={{ fontSize: '16px', color: '#1890ff' }} />}
                                            style={{
                                                // backgroundColor: "#52c41a", // Green
                                                // borderColor: "#52c41a",
                                                color: "#000",
                                            }}
                                            disabled={params.data.ProposalCreatedDate}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleView(params.data.FixtureSetupId)
                                                setSelectedRow(params.data);
                                                setPreviewOpen(true);
                                                // form.setFieldsValue(params.data);
                                            }}
                                        >
                                            Create
                                        </Button>
                                        <Button
                                            size="small"
                                            disabled={!params.data.ProposalCreatedDate}
                                            icon={
                                                <EditOutlined
                                                    style={{
                                                        fontSize: "16px",
                                                        color: "white",
                                                        display: "flex",
                                                        alignItems: "center",
                                                    }}
                                                />
                                            }
                                            style={{
                                                backgroundColor:
                                                    params.data.NewFixture === "Requested"
                                                        ? "red"
                                                        : "#d9d9d9",
                                                borderColor:
                                                    params.data.NewFixture === "Requested"
                                                        ? "red"
                                                        : "#d9d9d9",
                                                color: "white",
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleView(params.data.FixtureSetupId)
                                                setSelectedRow(params.data);
                                                setPreviewOpen(true);
                                                // form.setFieldsValue(params.data);
                                            }}
                                        >
                                            Edit
                                        </Button>
                                    </>}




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

    const handleView = async (id) => {
        try {
            const res = await createProposal({ FixtureSetupId: id })
            console.log(res.data)
            if (res?.data?.proposalHistory.length > 0) {
                setProposalHistory(res.data.proposalHistory)
            }
        } catch (err) {

        }
    }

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
            if (selectedRow.NewFixture == "Raised") {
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
                    getPopupContainer={(trigger) => trigger.parentElement}
                    value={selectedAssign[record.FixtureSetupId] ?? record.Assign}
                    onChange={(value) =>
                        setSelectedAssign((prev) => ({
                            ...prev,
                            [record.FixtureSetupId]: value,
                        }))
                    }
                    disabled={selectedRow?.NewFixture == "Raised" || selectedRow?.NewFixture == "Rejected" || selectedRow?.NewFixture == "Requested"}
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

    // const handleSubmit = async (values) => {
    //     try {
    //         const payload = {
    //             id: selectedRow?.Id,
    //             status: values.status,
    //             remark: values.remark,
    //             designer: values.designer,
    //             draftsman: values.draftsman,
    //         };
    //         await updateFixtureStatus(payload)
    //         message.success("Fixture updated successfully");
    //         setShowForm(false);

    //         fetchFixtureData();


    //     } catch (err) {
    //         console.log(err);
    //         message.error(err);
    //     }
    // };

    const updateStatus = async (id, status) => {
        try {
            // if (status == "Assign") {
            //     if (selectedRow.NewFixture != "Accepted") {
            //         message.error("Not Accepted")
            //         return
            //     }
            //     else {
            //         const res = await updateFixId({ data: id, status: status })
            //         console.log(res?.data?.data)
            //         if (res?.data?.success) {
            //             message.success("Fixture status updated successfully");

            //             setSelectedRow(prev => ({
            //                 ...prev,
            //                 NewFixture: "Assign",
            //             }));

            //             fetchFixtureData();
            //             getFixtureSetup(selectedRow.GID);
            //         }
            //     }

            // } else {
            const res = await updateFix({ id: id, status: status })
            console.log(res?.data?.data)
            if (res?.data?.success) {
                message.success("Fixture status updated successfully");
                setPdf(true)
                fetchFixtureData();
                setPreviewOpen(false)
            }
            // }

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

    const handleEdit = (record) => {
        form.setFieldsValue({
            ProposalDate: dayjs(record.ProposalDate),
            ProposalTime: dayjs(record.ProposalTime, "HH:mm:ss"),
            Remarks: record.Remarks,
        });

        setEditingProposal(record); // Store the selected proposal
    };

    const handleSubmit = async (values) => {
        try {
            let payload = {}
            if (editingProposal) {
                payload = {
                    ProposalId: editingProposal.ProposalId,
                    FixtureSetupId: selectedRow.FixtureSetupId,
                    ProposalDate: values.ProposalDate.format("YYYY-MM-DD"),
                    // ProposalTime: values.ProposalTime.format("HH:mm:ss"),
                    Remarks: values.Remarks,
                };
            } else {
                payload = {
                    FixtureSetupId: selectedRow.FixtureSetupId,
                    ProposalDate: values.ProposalDate.format("YYYY-MM-DD"),
                    // ProposalTime: values.ProposalTime.format("HH:mm:ss"),
                    Remarks: values.Remarks,
                };
            }
            console.log(payload);

            const { data } = await createProposal(payload);

            if (data.success) {
                message.success(data.message);
                setProposalHistory(data.proposalHistory);
                setEditingProposal(null)
                form.resetFields();
            }
        } catch (err) {
            console.log(err);
            message.error("Failed to create proposal");
        }
    };

    const gold = "linear-gradient(135deg, #E9C687 0%, #C9A05C 45%, #9C7A3C 100%)";
    const inkGrad = "linear-gradient(135deg, #26272E 0%, #17181C 100%)";
    const ink = "#17181C";
    const slate = "#6B7280";
    const border = "#EAE7DF";
    const goldTint = "#FBF3E2";
    const goldText = "#9C7A3C";

    const STATUS_STYLE = {
        raised: { bg: "#FBF3E2", fg: "#9C6B1A", border: "#EBCE93" }, // pending/raised → amber
        rejected: { bg: "#FCEAEA", fg: "#B91C1C", border: "#F3BCBC" },
        default: { bg: "#EAF7EE", fg: "#178A3E", border: "#B7E4C4" }, // accepted/other → green
    };
    return (
        <div style={{ padding: 10, marginTop: 64 }}>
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
                                padding: "20px",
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
                    <div className="review-overlay" style={{ backdropFilter: "blur(2px)", overflowY: "auto" }}>

                        <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
            .cs-descriptions .ant-descriptions-item-label { color: ${goldText} !important; font-weight: 600 !important; background: #FAF8F3 !important; font-family:'Inter',sans-serif; }
            .cs-descriptions .ant-descriptions-item-content { font-family:'Inter',sans-serif; color:${ink}; }
            .cs-mono .ant-descriptions-item-content { font-family:'IBM Plex Mono', monospace !important; font-size: 13px; }
            .cs-form .ant-form-item-label > label { font-weight: 600; color: ${ink}; }
            .cs-form .ant-picker, .cs-form .ant-input { border-radius: 9px !important; border-color: ${border} !important; }
            .cs-form .ant-picker:hover, .cs-form .ant-input:hover,
            .cs-form .ant-picker-focused, .cs-form .ant-input:focus { border-color: #C9A05C !important; box-shadow: 0 0 0 3px rgba(201,160,92,0.15) !important; }
            .cs-history-table .ant-table-thead > tr > th { background:#FAF8F3 !important; color:${ink}; font-weight:700; font-size:12px; letter-spacing:0.3px; border-bottom:1px solid ${border} !important; }
            .cs-history-table .ant-table-tbody > tr > td { border-bottom:1px solid #F3F1EA !important; }
            .cs-history-table .ant-table-tbody > tr:hover > td { background:#FBF9F4 !important; }
        `}</style>

                        <Button
                            type="text"
                            icon={<CloseOutlined />}
                            onClick={() => setPreviewOpen(false)}
                            style={{
                                position: "absolute",
                                top: 20,
                                right: 20,
                                zIndex: 1000,
                                width: 40,
                                height: 40,
                                borderRadius: "50%",
                                background: "#fff",
                                boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
                            }}
                        />

                        {/* Header */}
                        <div
                            className="review-header-card"
                            style={{
                                backgroundImage: inkGrad,
                                borderRadius: 18,
                                margin: "24px auto 0",
                                maxWidth: 1120,
                                padding: "18px 28px",
                                boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
                            }}
                        >
                            <div className="review-header-top" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>

                                <div className="review-header-left" style={{ display: "flex", alignItems: "center", gap: 14 }}>
                                    <div
                                        className="review-icon-circle"
                                        style={{
                                            width: 40, height: 40, borderRadius: "50%", background: "#fff",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                        }}
                                    >
                                        <ToolOutlined style={{ color: goldText, fontSize: 17 }} />
                                    </div>

                                    <div>
                                        <div
                                            className="review-title"
                                            style={{ color: "#fff", fontWeight: 800, fontSize: 19, fontFamily: "'Sora', sans-serif" }}
                                        >
                                            {selectedRow.GID}
                                        </div>
                                        <div className="review-subtitle" style={{ color: "#B9BBC2", fontSize: 13, marginTop: 2 }}>
                                            {selectedRow.Customer}
                                        </div>
                                    </div>
                                </div>

                                <div className="summary-item" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                    <div
                                        className="icon-box blue"
                                        style={{
                                            width: 34, height: 34, borderRadius: "50%", background: "#fff",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                        }}
                                    >
                                        <FileTextOutlined style={{ color: goldText, fontSize: 15 }} />
                                    </div>

                                    <div>
                                        <div className="label" style={{ color: "#D9DADD", fontWeight: 700, fontSize: 12 }}>
                                            Status
                                        </div>
                                        <div
                                            className="status-pill"
                                            style={{
                                                marginTop: 3,
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: 6,
                                                fontSize: 12,
                                                fontWeight: 700,
                                                padding: "3px 12px",
                                                borderRadius: 20,
                                                backgroundColor:
                                                    selectedRow?.NewFixture?.toLowerCase() === "raised"
                                                        ? STATUS_STYLE.raised.bg
                                                        : selectedRow?.NewFixture?.toLowerCase() === "rejected"
                                                            ? STATUS_STYLE.rejected.bg
                                                            : STATUS_STYLE.default.bg,
                                                color:
                                                    selectedRow?.NewFixture?.toLowerCase() === "raised"
                                                        ? STATUS_STYLE.raised.fg
                                                        : selectedRow?.NewFixture?.toLowerCase() === "rejected"
                                                            ? STATUS_STYLE.rejected.fg
                                                            : STATUS_STYLE.default.fg,
                                                border: `1px solid ${selectedRow?.NewFixture?.toLowerCase() === "raised"
                                                    ? STATUS_STYLE.raised.border
                                                    : selectedRow?.NewFixture?.toLowerCase() === "rejected"
                                                        ? STATUS_STYLE.rejected.border
                                                        : STATUS_STYLE.default.border
                                                    }`,
                                            }}
                                        >
                                            ● {selectedRow?.SetupStatus?.toUpperCase()}
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Body */}
                        <div className="review-body" style={{ maxWidth: 1120, margin: "20px auto 40px" }}>
                            <Form layout="vertical" form={form} onFinish={handleSubmit} className="cs-form">
                                <Card
                                    title={<span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, color: ink }}>Create Work Start Proposal</span>}
                                    headStyle={{ background: goldTint, borderBottom: `1px solid ${border}` }}
                                    style={{ borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 18px rgba(0,0,0,0.06)" }}
                                >
                                    <Row gutter={24}>

                                        {/* Left */}
                                        <Col span={12}>
                                            <Card
                                                title={<span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 14.5, color: ink }}>Request Details</span>}
                                                headStyle={{ background: "#fff", borderBottom: `1px solid ${border}` }}
                                                style={{ borderRadius: 12, border: `1px solid ${border}` }}
                                                bodyStyle={{ padding: 0 }}
                                            >
                                                <Descriptions bordered column={1} size="small" className="cs-descriptions">
                                                    <Descriptions.Item label="Request ID" className="cs-mono">
                                                        {selectedRow.GID}
                                                    </Descriptions.Item>

                                                    <Descriptions.Item label="Customer">
                                                        {selectedRow.Customer}
                                                    </Descriptions.Item>

                                                    <Descriptions.Item label="Requested By">
                                                        {selectedRow.RequestedBy}
                                                    </Descriptions.Item>

                                                    <Descriptions.Item label="Project Owner">
                                                        {selectedRow.ProjectOwner}
                                                    </Descriptions.Item>

                                                    <Descriptions.Item label="Sample Submission" className="cs-mono">
                                                        {selectedRow.SampleSubmissionDate}
                                                    </Descriptions.Item>
                                                </Descriptions>
                                            </Card>
                                        </Col>

                                        {/* Right */}
                                        <Col span={12}>
                                            <Card
                                                title={<span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 14.5, color: ink }}>Proposal Details</span>}
                                                headStyle={{ background: "#fff", borderBottom: `1px solid ${border}` }}
                                                style={{ borderRadius: 12, border: `1px solid ${border}` }}
                                            >
                                                <Row gutter={16}>
                                                    <Col span={12}>
                                                        <Form.Item
                                                            label="Proposed Start Date"
                                                            name="ProposalDate"
                                                            rules={[{ required: true, message: "Please select proposal date" }]}
                                                        >
                                                            <DatePicker
                                                                style={{ width: "100%" }}
                                                                format="DD/MM/YYYY"
                                                                getPopupContainer={(trigger) => trigger.parentNode}
                                                            />
                                                        </Form.Item>
                                                    </Col>


                                                </Row>

                                                <Form.Item
                                                    label="Proposal Remarks"
                                                    name="Remarks"
                                                    rules={[{ required: true, message: "Please enter remarks" }]}
                                                >
                                                    <Input.TextArea rows={4} placeholder="Enter proposal remarks..." />
                                                </Form.Item>
                                            </Card>
                                        </Col>

                                    </Row>

                                    <Divider />

                                    <Card
                                        title={<span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 14.5, color: ink }}>Proposal History</span>}
                                        headStyle={{ background: "#fff", borderBottom: `1px solid ${border}` }}
                                        style={{ borderRadius: 12, border: `1px solid ${border}` }}
                                        bodyStyle={{ padding: 0 }}
                                    >
                                        <Table
                                            rowKey="ProposalId"
                                            pagination={false}
                                            dataSource={proposalHistory}
                                            className="cs-history-table"
                                            columns={[
                                                {
                                                    title: "Created Date",
                                                    dataIndex: "CreatedDate",
                                                    render: (value) => (
                                                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: goldText }}>
                                                            {dayjs(value).format("DD/MM/YYYY HH:mm")}
                                                        </span>
                                                    ),
                                                },
                                                {
                                                    title: "Proposal Date",
                                                    dataIndex: "ProposalDate",
                                                    render: (value) => (
                                                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: "#2563EB" }}>
                                                            {dayjs(value).format("DD/MM/YYYY")}
                                                        </span>
                                                    ),
                                                },
                                                {
                                                    title: "Proposal Time",
                                                    dataIndex: "ProposalTime",
                                                    render: (value) => (
                                                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: "#2563EB" }}>
                                                            {dayjs(value, "HH:mm:ss").format("hh:mm A")}
                                                        </span>
                                                    ),
                                                },
                                                {
                                                    title: "Status",
                                                    dataIndex: "Status",
                                                    render: (text) => {
                                                        const s = text === "Pending" ? STATUS_STYLE.raised
                                                            : text === "Accepted" ? STATUS_STYLE.default
                                                                : STATUS_STYLE.rejected;
                                                        return (
                                                            <span style={{
                                                                display: "inline-block", fontSize: 11.5, fontWeight: 700,
                                                                padding: "2px 11px", borderRadius: 20,
                                                                background: s.bg, color: s.fg, border: `1px solid ${s.border}`,
                                                            }}>
                                                                {text}
                                                            </span>
                                                        );
                                                    },
                                                },
                                                {
                                                    title: "Remarks",
                                                    dataIndex: "Remarks",
                                                    render: (text) => <span style={{ color: "#3F4147" }}>{text}</span>,
                                                },
                                            ]}
                                        />
                                    </Card>

                                </Card>

                                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
                                    <Button
                                        onClick={() => setPreviewOpen(false)}
                                        style={{ borderRadius: 9, borderColor: border, color: slate, fontWeight: 600 }}
                                    >
                                        Cancel
                                    </Button>

                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        style={{
                                            backgroundImage: gold,
                                            border: "none",
                                            borderRadius: 9,
                                            fontWeight: 700,
                                        }}
                                    >
                                        Submit Proposal
                                    </Button>
                                </div>
                            </Form>
                        </div>

                    </div>
                )}

            </div>
        </div>

    );
}
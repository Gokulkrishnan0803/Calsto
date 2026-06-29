import React, {
    useEffect,
    useState,
    useRef,
    useMemo,
} from "react";

import { Button, message, Grid, Input } from "antd";
import { AgGridReact } from "ag-grid-react";

import {
    ModuleRegistry,
    AllCommunityModule,
} from "ag-grid-community";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

import { getFixtureData } from "../../services/api";
import Design from "./Design";

import {
    PlusOutlined,
    ArrowLeftOutlined,
    RollbackOutlined
} from "@ant-design/icons";

import { useNavigate, useLocation } from "react-router-dom";
import "../../styles/app.css"
const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
    AllCommunityModule,
]);

export default function Enquiry() {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const navigate = useNavigate();
    const location = useLocation();

    const gridRef = useRef(null);

    const [data, setData] = useState([]);
    const [allData, setAllData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [columnDefs, setColumnDefs] = useState([]);
    const [selectedRow, setSelectedRow] = useState(null);
    const [rowCount, setRowCount] = useState(0);

    const [quickFilterText, setQuickFilterText] = useState("");

    const username = sessionStorage.getItem("username")?.trim();
    const isAdmin = username === "Admin";

    const [windowHeight, setWindowHeight] = useState(
        window.innerHeight
    );
    const [activeStatus, setActiveStatus] = useState("All");

    //     const statusTabs = [
    //         "All",
    //         ...new Set(
    //             allData
    //                 .map((row) => row.status)
    //                 .filter(Boolean)
    //         ),
    //     ];
    //     const handleStatusFilter = (status) => {
    //     setActiveStatus(status);

    //     if (status === "All") {
    //         setFilteredData(allData);
    //         setRowCount(allData.length);
    //         return;
    //     }

    //     const filtered = allData.filter((row) => {
    //         const rowStatus = String(row.status || "")
    //             .trim()
    //             .toLowerCase();

    //         if (status === "Completed") {
    //             return rowStatus === "completed";
    //         }

    //         if (status === "Pending") {
    //             return rowStatus !== "completed";
    //         }

    //         return true;
    //     });

    //     setFilteredData(filtered);
    //     setRowCount(filtered.length);
    // };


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

    const defaultColDef = useMemo(
        () => ({
            sortable: true,
            filter: true,
            floatingFilter: true,
            resizable: true,
            flex: 1,
        }),
        []
    );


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

     const fetchFixtureData = async () => {
        try {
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

                setColumnDefs(dynamicCols);
            }
        } catch (err) { 
            message.error("Failed to fetch data");
        }
    };

    useEffect(() => {
        fetchFixtureData();
    }, []);

    const onGridReady = (params) => {
        setRowCount(
            params.api.getDisplayedRowCount()
        );
    };

    const onFilterChanged = (params) => {
        setRowCount(
            params.api.getDisplayedRowCount()
        );
    };

    return (
        <div style={{
            background: 'white',
            backdropFilter: "blur(10px)",
            borderRadius: 20,
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            border: "1px solid rgba(255,255,255,0.5)",
            marginTop: 10
        }}>
            {isAdmin ? (
                <div style={{ padding: 10 }}>
                    {/* Header */}
                    <div style={{ marginTop: 10 }}>
                        <Button
                            icon={<RollbackOutlined />}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                navigate(-1);
                            }}
                            style={{
                                backgroundColor: "#c0d4ec",
                                color: "#031f41",
                                fontWeight: 600,
                                fontSize: 15,
                            }}
                        >
                            Back
                        </Button>
                    </div>
                    <div
                        style={{
                            display: "flex",

                            alignItems: "center",
                            justifyContent: 'space-between',
                            gap: 16,
                            marginTop: 10,
                            flexWrap: "wrap",
                        }}
                    >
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
                        <div style={{ display: 'flex' }}>
                            {/* <div>
                                <Input.Search
                                    size="large"
                                    placeholder="Search Fixtures..."
                                    allowClear
                                    value={
                                        quickFilterText
                                    }
                                    onChange={(e) =>
                                        setQuickFilterText(
                                            e.target.value
                                        )
                                    }
                                />
                            </div> */}
                            <div>
                                <Button
                                    type="primary"
                                    size="large"
                                    icon={<PlusOutlined />}

                                    onClick={() => navigate("/mes/add1")}
                                    style={{
                                        background:
                                            "linear-gradient(135deg,#01275c,#0d6efd)",
                                        border: "none",
                                        borderRadius: 10,
                                        fontWeight: 600,
                                    }}
                                >
                                    New Fixture
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Record Count */}
                    {/* Status Tabs */}


                    {/* Record Count */}
                    <div
                        style={{
                            marginBottom: 10,
                            fontWeight: 600,
                            color: "#666",
                        }}
                    >
                        Showing {rowCount} Records
                    </div>

                    {/* Grid */}
                    <div className="grid-card">

                        <div
                            className="ag-theme-alpine custom-grid"
                            style={{
                                height: `calc(${windowHeight}px - 180px)`,
                            }}
                        >
                            <AgGridReact
                                rowData={filteredData}
                                columnDefs={columnDefs}
                                rowSelection="single"
                                autoSizePadding={10}
                                rowHeight={38}
                                headerHeight={42}
                                headerFontWeight={600}
                                floatingFiltersHeight={30}
                                pagination={true}
                                paginationPageSize={50}

                            />
                        </div>


                        {/* autoSizePadding={20}
                                rowHeight={38}
                                headerHeight={42}
                                 wrapHeaderText={true}

                                defaultColDef={{
                                    sortable: true,
                                    filter: true,
                                    floatingFilter: true,
                                    resizable: true,
                                    minWidth: 150,

                                    cellStyle: {
                                        fontSize: "16px",
                                        fontWeight: "500",
                                    },
                                }}
                                pagination={true}
                                headerFontWeight={600}
                                floatingFiltersHeight={25}

                                paginationPageSize={50} */}
                    </div>
                </div>
            ) : (
                <Design />
            )}
        </div>
    );
}   
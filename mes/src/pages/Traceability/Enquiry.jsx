import React, {
    useEffect,
    useState,
    useRef,
    useMemo,
} from "react";

import { Button, message, Grid, Input, Space, Tag } from "antd";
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
    RollbackOutlined,
    InfoCircleOutlined,
    CheckOutlined,
    EditOutlined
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
    const isAdmin = username == "Admin" || username == "Admin1";
    const role = sessionStorage.getItem("role")?.trim();

    const [windowHeight, setWindowHeight] = useState(
        window.innerHeight
    );
    const [activeStatus, setActiveStatus] = useState("All");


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
                    // , "ProjectOwner"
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
                    // ProjectOwner: "Project Owner",
                    SampleLocation: "Sample Location",
                    DesignRequiredDate: "Design Required Date",
                    SampleSubmissionDate: "Sample Submission Date",
                    TotalNewFixtures: "New Fixtures",
                    TotalDuplication: "Duplicate Fixtures",
                    NetFixtures: "Net Fixtures",
                    NewFixture: "Status",
                };
                const columnWidths = {
                    GID: 80,
                    Customer: 360,
                    PartName: 100,
                    FixtureOwner: 30,
                    CustomerPONumber: 170,
                    // ProjectOwner: 150,
                    SampleLocation: 130,
                    DesignRequiredDate: 150,
                    SampleSubmissionDate: 150,
                    TotalNewFixtures: 100,
                    TotalDuplication: 80,
                    NetFixtures: 100,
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

                            //                            if (key === "NewFixture") {
                            //                             console.log(params.value);
                            // console.log(typeof params.value);
                            //     let color = "default";

                            //     switch (params?.value) {
                            //         case "Raised":
                            //             color = "orange";
                            //             break;

                            //         case "Rejected":
                            //             color = "red";
                            //             break;

                            //         case "Accepted":
                            //             color = "green";
                            //             break;

                            //         case "Assign":
                            //             color = "blue";
                            //             break;

                            //         default:
                            //             color = "default";
                            //     }

                            //     return (
                            //         <Tag
                            //             color={color}
                            //             style={{
                            //                 borderRadius: 20,
                            //                 padding: "3px 12px",
                            //                 fontWeight: 600,
                            //                 textAlign: "center",
                            //                 minWidth: 90,
                            //             }}
                            //         >
                            //             {params?.value}
                            //         </Tag>
                            //     );
                            // }


                            return baseStyle;
                        },
                        cellRenderer:
                            key === "NewFixture"
                                ? (params) => {
                                    const colors = {
                                        Raised: "orange",
                                        Rejected: "red",
                                        Accepted: "green",
                                        Assign: "blue",
                                        Scheduled: "blue",
                                    };

                                    return (
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                            <Tag color={colors[params.value] || "default"}
                                                style={{
                                                    borderRadius: "10px",
                                                    padding: "4px 12px",
                                                    fontWeight: 600,
                                                    fontSize: "14px",
                                                    minWidth: "100px",
                                                    textAlign: "center",
                                                    display: "inline-block",
                                                    cursor: "default",
                                                }}>
                                                {params.value}
                                            </Tag>
                                        </div>
                                    );
                                }
                                : undefined,
                        cellStyle: (params) => ({
                            fontWeight: 400,
                            display: "flex",
                            justifyContent: "center",
                        }),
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
                        // const { NewFixture } = params.data;

                        return (
                            <Space>
                                {role == "Admin1" ? (
                                    <Button
                                        size="small"
                                        icon={
                                            <CheckOutlined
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
                                                    ? "#52c41a"
                                                    : "#d9d9d9",
                                            borderColor:
                                                params.data.NewFixture === "Requested"
                                                    ? "#52c41a"
                                                    : "#d9d9d9",
                                            color: "white",
                                        }}
                                        onClick={() =>
                                            navigate("/mes/accept", {
                                                state: params.data,
                                            })
                                        }
                                        disabled={params.data.NewFixture != "Requested"}
                                    >
                                        Accept
                                    </Button>
                                ) : (
                                    <Button
                                        size="small"
                                        disabled={params.data.NewFixture != "Requested"}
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
                                        onClick={() =>
                                            navigate("/mes/edit", {
                                                state: params.data,
                                            })
                                        }
                                    >
                                        Edit
                                    </Button>
                                )}
                                <Button
                                    size="small"
                                    icon={<InfoCircleOutlined style={{ fontSize: '16px', color: '#1890ff', alignItems: 'center', display: 'flex' }} />}
                                    style={{
                                        // backgroundColor: "#52c41a", // Green
                                        // borderColor: "#52c41a",
                                        color: "#000",
                                    }}
                                    onClick={() => navigate("/mes/view", { state: params.data })}
                                >
                                    View
                                </Button>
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
    const handleBack = () => {
        navigate(location.state?.from || "/mes/projects");
    };
    return (

        <div style={{ padding: 10, marginTop: 64 }}>
            {/* Header */}
            {/* <Button
                htmlType="button"
                icon={<RollbackOutlined />}
                onClick={handleBack}
                style={{
                    backgroundColor: "#997c15",
                    color: "white",
                    fontWeight: 600,
                    fontSize: 15,
                }}
            >
                Back
            </Button> */}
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
                                            ? "#997c15"
                                            : "#997c15",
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
                        {username != "Admin1" &&
                            <Button
                                type="primary"
                                size="large"
                                icon={<PlusOutlined />}

                                onClick={() => navigate("/mes/add1")}
                                style={{
                                    background:
                                        "#997c15",
                                    border: "none",
                                    borderRadius: 10,
                                    fontWeight: 600,
                                    // color:"#997c15"
                                }}
                            >
                                New Fixture
                            </Button>}
                    </div>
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

            {/* Grid */}
            <div className="grid-card">

                <div
                    className="ag-theme-alpine custom-grid"
                    style={{
                        height: `calc(${windowHeight}px - 180px)`,
                        marginBottom: 20,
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
                        // floatingFiltersHeight={30}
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

    );
}   
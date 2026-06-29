import React, { useEffect, useState, useRef } from "react";
import { Button, message, Flex, Grid, Input, Progress, Card, Typography, Table } from "antd";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Alarm, Project, Views } from "../../../../container/src/service/api";
import LotScreen from "./LotScreen";
import ProjectDetails from "./ProjectDet";
import Navbar from "./Navbar";
import { useLocation } from "react-router-dom";
import { getFixtureData } from "../../services/api";
import {
  PlusOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  FolderOutlined,
  AppstoreOutlined,
  DatabaseOutlined,
  ToolOutlined,
  UserOutlined,
  FileTextOutlined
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

  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";
import NonFixture from "./Non-Fixture";
import Design from "./Design";


const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
  AllCommunityModule,
]);

const StatCard = ({ title, value, color, trendData, icon }) => {
  return (
    <div
      style={{
        backgroundColor: "#e8e3e364",
        borderRadius: 16,
        padding: 20,
      }}
    >
      {/* TOP */}
      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20
          }}
        >
          <div style={{ display: 'flex', gap: 5 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `${color}15`
              }}
            >
              {getIcon(icon, color)}
            </div>
            <div style={{
              color: "#777", fontSize: 15, display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              {title}
            </div>

            {/* ICON */}

          </div>
          <div style={{ fontSize: 25, fontWeight: 600 }}>
            {value}
          </div>
        </div>


      </div>

      {/* LINE */}
      {/* <div style={{ height: 60 }}>

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="mountainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={color} stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <Area
              type="linear"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              fill="url(#mountainGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div> */}
    </div>
  );
};

const getIcon = (type, color) => {
  const style = { fontSize: 20, color };

  switch (type) {
    case "records":
      return <DatabaseOutlined style={style} />;
    case "components":
      return <AppstoreOutlined style={style} />;
    case "machines":
      return <ToolOutlined style={style} />;
    case "designers":
      return <UserOutlined style={style} />;
    case "draftsman":
      return <FileTextOutlined style={style} />;
    default:
      return null;
  }
};

export default function BarcodeTracePage({ navigate }) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [editedRows, setEditedRows] = useState({});
  const gridRef = useRef();
  const [columnDefs, setColumnDefs] = useState([]);
  const [columnDef, setColumnDef] = useState([]);

  const [selectedRow, setSelectedRow] = useState(null);
  const [rowCount, setRowCount] = useState(0);
  const [selected, setSelected] = useState(null);
  const [searchText, setSearchText] = useState("");
  const location = useLocation();

  const viewsName = location.state?.viewsName;
  const projectDetails = location.state?.projectDetails;

  const username = sessionStorage.getItem("username")?.trim();
  const isAdmin = username == "Admin";

  const [windowHeight, setWindowHeight] = useState(window.innerHeight);
  console.log(windowHeight)
  useEffect(() => {
    const handleResize = () => {
      setWindowHeight(window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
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

  const fetchFixtureData = async (data) => {
    try {
      const res = await getFixtureData();
      console.log(res.data?.data)
      setData(res.data?.data);
      if (res.data?.data.length > 0) {
        const requiredKeys = [
                    "GID"
                    , "Customer"
                    , "PartName"
                    , "FixtureOwner"
                    , "CustomerPONumber"
                    , "VolumePerDay"
                    , "CycleTimePerPart"
                    , "PrimaryMachine"
                    , "ProjectOwner"
                    , "ProductionTeam"
                    , "QualityTeam"
                    , "FoundryTeam"
                    , "ToolingTeam"
                    , "SampleLocation"
                    , "ProductionLocation"
                    , "RequestedBy"
                    , "ApprovedBy"
                    , "DesignRequiredDate"
                    , "FixtureRequiredDate"
                    , "SampleSubmissionDate"
                    , "Status"
                    , "TotalNewFixtures"
                    , "TotalDuplication"
                    , "NetFixtures"
                    , "CreatedDate"
                    , "NewFixture"
                ];
        const dynamicCols = requiredKeys.map((key) => ({
          field: key,
          sortable: true,
          filter: getFilterType(key),
          floatingFilter: true,
          resizable: true,

          valueFormatter: (params) => {
            if (
              key.toLowerCase().includes("date") ||
              key.toLowerCase().includes("time")
            ) {
              return params.value
                ? new Date(params.value).toLocaleString()
                : "";
            }

            return params.value;
          },
        }));

        setColumnDefs(dynamicCols);
      }
    } catch (err) {
      message.error("Failed to fetch data");
    }
  };
  useEffect(() => {
    // if (isAdmin) {
    fetchFixtureData();
    // }
  }, [])
  const onGridReady = (params) => {
    setRowCount(params.api.getDisplayedRowCount());
  };

  const onFilterChanged = (params) => {
    setRowCount(params.api.getDisplayedRowCount());
  };

  const dashboardStats = {
    totalRecords: data.length,
    totalComponents: [...new Set(data.map(x => x.component_name))].length,
    totalMachines: [...new Set(data.map(x => x.machine))].length,
    totalDesigners: [...new Set(data.map(x => x.designer))].length,
    totalDraftsman: [...new Set(data.map(x => x.draftsman))].length,
  };



  const totalRecordTrend = Object.entries(
    data.reduce((acc, row) => {
      if (!row.date) return acc;

      const date = new Date(row.date).toLocaleDateString();
      acc[date] = (acc[date] || 0) + 1;

      return acc;
    }, {})
  ).map(([date, count]) => ({
    date,
    value: count,
  }));

  const machineTrend = Object.entries(
    data.reduce((acc, row) => {
      if (!row.date || !row.machine) return acc;

      const date = new Date(row.date).toLocaleDateString();

      if (!acc[date]) {
        acc[date] = new Set();
      }

      acc[date].add(row.machine);

      return acc;
    }, {})
  ).map(([date, machines]) => ({
    date,
    value: machines.size,
  }));

  const componentTrend = Object.entries(
    data.reduce((acc, row) => {
      if (!row.date || !row.component_name) return acc;

      const date = new Date(row.date).toLocaleDateString();

      if (!acc[date]) {
        acc[date] = new Set();
      }

      acc[date].add(row.component_name);

      return acc;
    }, {})
  ).map(([date, components]) => ({
    date,
    value: components.size,
  }));

  const designerTrend = Object.entries(
    data.reduce((acc, row) => {
      if (!row.date || !row.designer) return acc;

      const date = new Date(row.date).toLocaleDateString();

      if (!acc[date]) {
        acc[date] = new Set();
      }

      acc[date].add(row.designer);

      return acc;
    }, {})
  )
    .map(([date, designer]) => ({
      date,
      value: designer.size,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const draftsmanTrend = Object.entries(
    data.reduce((acc, row) => {
      if (!row.date || !row.draftsman) return acc;

      const date = new Date(row.date).toLocaleDateString();

      if (!acc[date]) {
        acc[date] = new Set();
      }

      acc[date].add(row.draftsman);

      return acc;
    }, {})
  )
    .map(([date, draftsmen]) => ({
      date,
      value: draftsmen.size,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const groupCount = (key) => {
    return data.reduce((acc, row) => {
      const value = row[key] || "Unknown";
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {});
  };
  const COLORS = ["#3B82F6", "#22C55E", "#F59E0B", "#A855F7", "#EF4444"];
  const segmentData = Object.entries(
    data.reduce((acc, row) => {
      const key = row.FixtureOwner || "Unknown";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({
    name,
    value,
  }));

  const locationData = Object.entries(groupCount("ProductionLocation"))
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const columns = [
    {
      title: "Customer",
      dataIndex: "Customer",
      key: "Customer",
    },
    {
      title: "Fixture",
      dataIndex: "GID",
      key: "GID",
    },
    {
      title: "Status",
      dataIndex: "Status",
      key: "Status",
    },
  ];
  const panelHeight = windowHeight - 150;

  return (
    <div style={{
      background: 'white',
      backdropFilter: "blur(10px)",
      borderRadius: 20,
      boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
      border: "1px solid rgba(255,255,255,0.5)",
      marginTop: 10
    }}>
      {/* TOP STATS */}
    {isAdmin ?
        <div style={{ padding: 10 }}>
          <div style={{ display: 'flex', gap: 20, width: '100%' }}>
            <div
              style={{
                display: "flex",
                gap: 20,
                marginBottom: 30,
              }}
            >
              <StatCard
                title="Total Records"
                value={dashboardStats.totalRecords}
                color="#3B82F6"
                trendData={totalRecordTrend}
                icon="records"
              />

              <StatCard
                title="Total Components"
                value={dashboardStats.totalComponents}
                color="#22C55E"
                trendData={componentTrend}
                icon="components"
              />

              <StatCard
                title="Total Machines"
                value={dashboardStats.totalMachines}
                color="#A855F7"
                trendData={machineTrend}
                icon="machines"
              />

              <StatCard
                title="Total Designers"
                value={dashboardStats.totalDesigners}
                color="#F59E0B"
                trendData={designerTrend}
                icon="designers"
              />

              <StatCard
                title="Total Draftsman"
                value={dashboardStats.totalDraftsman}
                color="#06B6D4"
                trendData={draftsmanTrend}
                icon="draftsman"
              />
            </div>

            {/* Separate Clickable Enquiry Card */}
            <div
              onClick={() => navigate("/mes/enquiry")}
              style={{
                cursor: "pointer",
                height: '10%'
              }}
            >
              <StatCard
                title="Enquiry"
                value=""
                color="#EF4444"
                trendData={[]}
                icon="records"
              />
            </div>
          </div>
          {/* <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
              marginBottom: 16,
              marginTop: 10,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                flex: "1 1 300px",
                minWidth: 250,
              }}
            >
              <Input.Search
                size="large"
                placeholder="Search all columns..."
                allowClear
                value={searchText}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchText(value);

                  gridRef.current?.api?.setGridOption(
                    "quickFilterText",
                    value
                  );
                }}
              />
            </div>

            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => navigate("/add1")}
              style={{
                background: "linear-gradient(135deg,#01275c,#0d6efd)",
                border: "none",
                borderRadius: 10,
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              New Fixture
            </Button>
          </div> */}







          <div
            style={{
              width: "100%",
              display: "flex",
              gap: 20,
              alignItems: "stretch",
            }}
          >
            {/* LEFT PANEL */}
            <div
              className="left-panel"
              style={{
                height: panelHeight,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Donut + Legend */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    flex: "1 1 220px",
                    minWidth: 220,
                    height: 280,
                  }}
                >
                  <h3>Record by Segment</h3>

                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={segmentData}
                        cx="50%"
                        cy="50%"
                        innerRadius="60%"
                        outerRadius="80%"
                        dataKey="value"
                      >
                        {segmentData.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div
                  style={{
                    flex: "1 1 180px",
                    minWidth: 180,
                  }}
                >
                  {segmentData.map((item, index) => (
                    <div
                      key={item.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 3,
                          background: COLORS[index % COLORS.length],
                          marginRight: 8,
                        }}
                      />

                      <div style={{ flex: 1 }}>{item.name}</div>

                      <b>{item.value}</b>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div style={{ marginTop: 20 }}>
                <h3>Record by Location</h3>

                {locationData.map((item) => (
                  <div key={item.name} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>{item.name}</span>
                      <span>{item.value}</span>
                    </div>

                    <Progress
                      percent={Math.round(
                        (item.value / data.length) * 100
                      )}
                      showInfo={false}
                      strokeColor="#22C55E"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT PANEL */}
            <div
              style={{
                flex: 1,
                height: panelHeight,
              }}
            >
              <Table
                columns={columns}
                dataSource={data}
                bordered
                rowKey={(record) => record.id}
                pagination={false}
                sticky
                scroll={{
                  y: panelHeight, // table header height adjustment
                }}
                onRow={(record) => ({
                  onClick: () => {
                    setSelectedRow(record);
                  },
                })}
                rowClassName={(record) =>
                  selectedRow?.id === record.id ? "selected-row" : ""
                }
              />
            </div>
          </div>

        </div>
        : (
          <Design />
        )}

    </div>
  );
}
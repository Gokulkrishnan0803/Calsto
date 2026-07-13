import React, { useEffect, useState, useRef } from "react";
import { Button, message, Flex, Grid, Input, Progress, Card, Typography, Table, Tag, Row, Col } from "antd";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Alarm, Project, Views } from "../../../../container/src/service/api";
import LotScreen from "./LotScreen";
import ProjectDetails from "./ProjectDet";
import Navbar from "./Navbar";
import { Link, useLocation } from "react-router-dom";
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
  ComposedChart,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
  LabelList
} from "recharts";
import NonFixture from "./Non-Fixture";
import Design from "./Design";
import DesignAcceptance from "./DesignAcceptance";


const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
  AllCommunityModule,
]);

const StatCard = ({ title, value, icon }) => {
  return (
    <Card
      bordered={false}
      style={{
        borderRadius: 18,
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 2px 10px rgba(0,0,0,.05)",
      }}
      bodyStyle={{
        padding: 18,
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -20,
          top: -20,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "#F5E8CC",
          opacity: .5,
        }}
      />

      <Flex gap={15}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background:
              "linear-gradient(135deg,#E9C687,#C9A05C,#9C7A3C)",
          }}
        >
          {getIcon(icon)}
        </div>

        <div>
          <div
            style={{
              fontSize: 14,
              color: "#555",
              fontWeight: 500,
            }}
          >
            {title}
          </div>

          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              marginTop: 6,
            }}
          >
            {value}

            <span
              style={{
                fontSize: 12,
                color: "#888",
                marginLeft: 5,
              }}
            >
              Nos
            </span>
          </div>
        </div>
      </Flex>
    </Card>
  );
};

const getIcon = (type) => {
  const style = {
    fontSize: 26,
    color: "#fff",
  };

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

export default function BarcodeTracePage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const navigate = useNavigate();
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

  const isAdmin = username === "Admin" || username === "Admin1";
  const Designs = username === "Design" || username === "User";
  const isDesigner = username === "Designer" || username === "Designer1";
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
  const getStatusColor = (status) => {
    switch (status) {
      case "Accepted":
        return "green";
      case "Scheduled":
        return "blue";
      case "Raised":
        return "orange";
      case "Rejected":
        return "red";
      default:
        return "default";
    }
  };
  const columns = [
    {
      title: "Customer",
      dataIndex: "Customer",
      key: "Customer",
      ellipsis: true,
      width: 120,
      render: (text) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: "Fixture",
      dataIndex: "GID",
      key: "GID",
      width: 120,
      align: "center",
    },
    {
      //  , "TotalNewFixtures"
      //     , "TotalDuplication"
      //     , "NetFixtures"
      title: "Total Fixtures",
      dataIndex: "TotalNewFixtures",
      key: "TotalNewFixtures",
      width: 80,
      align: "center",
    },
    {
      //  , "TotalNewFixtures"
      //     , "TotalDuplication"
      //     , "NetFixtures"
      title: "Total Duplication",
      dataIndex: "TotalDuplication",
      key: "TotalDuplication",
      width: 80,
      align: "center",
    },
    {
      //  , "TotalNewFixtures"
      //     , "TotalDuplication"
      //     , "NetFixtures"
      title: "Net Fixtures",
      dataIndex: "NetFixtures",
      key: "NetFixtures",
      width: 80,
      align: "center",
    },
    {
      title: "Status",
      dataIndex: "NewFixture",
      key: "NewFixture",
      align: "center",
      width: 120,
      render: (status) => (
        <Tag
          color={getStatusColor(status)}
          style={{
            borderRadius: 20,
            padding: "3px 12px",
            fontWeight: 600,
          }}
        >
          {status}
        </Tag>
      ),
    },
  ];

  const last7DaysData = (() => {
    const result = {};

    for (let i = 7; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      });

      result[key] = {
        date: key,
        fixtures: 0,
        enquiries: 0,
        cumulative: 0,
      };
    }

    data.forEach((item) => {
      if (!item.SampleSubmissionDate) return;

      const key = new Date(item.SampleSubmissionDate).toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
        }
      );

      if (result[key]) {
        result[key].fixtures += Number(item.NetFixtures || 0);
        result[key].enquiries += 1;
      }
    });

    let running = 0;

    return Object.values(result).map((item) => {
      running += item.fixtures;
      return {
        ...item,
        cumulative: running,
      };
    });
  })();
  const panelHeight = windowHeight - 150;
  function SectionLabel({ children, count }) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 ,marginTop:'10px'}}>
        <span style={{ width: 4, height: 16, borderRadius: 2, backgroundImage: "linear-gradient(135deg, #E9C687 0%, #C9A05C 45%, #9C7A3C 100%)", display: "inline-block" }} />
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", color: "#17181C" }}>
          {children}
        </span>
        <span style={{ flex: 1, height: 1, background: '#EAE7DF' }} />
        {count !== undefined && <span style={{ fontSize: 12.5, color: '#6B7280' }}>{count}</span>}
      </div>
    );
  }
  return (


    <div style={{ padding: 10, marginTop: 64 }}>
      <div className="t">
        <div className="t-content" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <Typography.Text
              style={{
                color: "#C79A47",
                fontWeight: 600,
                letterSpacing: 1,
              }}
            >
              FIXTURE OVERVIEW
            </Typography.Text>

            <Typography.Title
              level={2}
              style={{
                margin: 0,
              }}
            >
              Dashboard
            </Typography.Title>
          </div>

          <Button
            type="primary"
            style={{
              background:
                "linear-gradient(135deg,#E9C687,#C9A05C,#9C7A3C)",
              border: 0,
              borderRadius: 10,
            }}
          >
            Refresh
          </Button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
          width: "100%",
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

        {/* <div
              onClick={() => navigate("/mes/enquiry", { replace: true })}
              style={{ cursor: "pointer" }}
              className="enquiry-card"
            >
              <StatCard
                title="Enquiry"
                value=""
                color="#EF4444"
                trendData={[]}
                icon="records"
              />
            </div> */}
      </div>


      {/* <Row gutter={16} style={{ marginTop: 20 }}>
        <Col span={13}>
          <Card
            title="FIXTURE SUMMARY"
            style={{ borderRadius: 16 }}
            bodyStyle={{
              height: 180,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "#999",
            }}
          >
            No data for this selection
          </Card>
        </Col>

        <Col span={11}>
          <Card
            title="PENDING APPROVALS"
            style={{ borderRadius: 16 }}
            bodyStyle={{
              height: 180,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "#999",
            }}
          >
            No data for this selection
          </Card>
        </Col>
      </Row> */}

      <SectionLabel count={data.length}>Recent Fixture Records</SectionLabel>


      <div
        style={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          gap: 20,
          width: "100%",
          alignItems: "stretch",
        }}
      >
        {/* Left */}
        <div
          style={{
            flex: 1.3,
            minWidth: 0,
          }}
        >

          <Card
            bordered={false}
            style={{
              // marginTop: 20,
              borderRadius: 16,
              boxShadow: "0 4px 18px rgba(0,0,0,0.08)",
            }}
            title={
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#1f2937",
                }}
              >
                Fixture Analysis - Last 7 Days
              </span>
            }
          >
            <ResponsiveContainer width="100%" height={420}>
              <ComposedChart
                data={last7DaysData}
                margin={{
                  top: 30,
                  right: 40,
                  left: 10,
                  bottom: 20,
                }}
              >
                <defs>
                  <linearGradient
                    id="barGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#4F8EF7" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>

                  <linearGradient
                    id="areaGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#52C41A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#52C41A" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#E5E7EB"
                  strokeDasharray="5 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{
                    fontSize: 14,
                    fill: "#555",
                  }}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  yAxisId="left"
                  tick={{
                    fontSize: 14,
                    fill: "#2563EB",
                  }}
                  tickLine={false}
                  axisLine={false}
                  label={{
                    value: "Fixtures",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#2563EB",
                  }}
                />

                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{
                    fontSize: 14,
                    fill: "#FA8C16",
                  }}
                  tickLine={false}
                  axisLine={false}
                  label={{
                    value: "Enquiries",
                    angle: 90,
                    position: "insideRight",
                    fill: "#FA8C16",
                  }}
                />

                <Tooltip />

                <Legend
                  verticalAlign="top"
                  height={50}
                  iconType="circle"
                />

                <Bar
                  yAxisId="left"
                  dataKey="fixtures"
                  name="Total Fixtures"
                  fill="url(#barGradient)"
                  radius={[8, 8, 0, 0]}
                  barSize={40}
                >
                  <LabelList
                    dataKey="fixtures"
                    position="top"
                  />
                </Bar>

                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="cumulative"
                  name="Cumulative Fixtures"
                  stroke="#27AE60"
                  strokeWidth={2.5}
                  fill="url(#areaGradient)"
                />

                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="enquiries"
                  name="Total Enquiries"
                  stroke="#FA8C16"
                  strokeWidth={3}
                  dot={{
                    r: 5,
                    strokeWidth: 2,
                    fill: "#FA8C16",
                  }}
                  activeDot={{
                    r: 7,
                  }}
                >
                  <LabelList
                    dataKey="enquiries"
                    position="top"
                  />
                </Line>
              </ComposedChart>
            </ResponsiveContainer>
          </Card>

        </div>

        {/* Right */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Card
            bordered={false}
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 18px rgba(0,0,0,.08)",
              height: "100%",
            }}
            bodyStyle={{
              padding: 0,
            }}
          >
            <Table
              columns={columns}
              dataSource={data}
              rowKey="id"
              pagination={false}
              bordered
              scroll={{
                y: 420,
              }}
            />
          </Card>
        </div>
      </div>
    </div>

  );
}










































// import React, { useMemo, useState } from "react";
// import {
//   ComposedChart, Bar, Area, Line, XAxis, YAxis, CartesianGrid,
//   Tooltip, Legend, ResponsiveContainer, LabelList,
// } from "recharts";
// import {
//   Database, Boxes, Wrench, Users, FileSignature, Inbox,
//   Search, Bell, ChevronDown, TrendingUp, LayoutGrid,
//   ClipboardList, Settings, Menu, X,
// } from "lucide-react";

// /* ------------------------------------------------------------------ */
// /*  Sample data — swap for live API data                              */
// /* ------------------------------------------------------------------ */

// const CUSTOMERS = ["TVS Motor", "Ashok Leyland", "Mahindra", "Tata Motors", "Bajaj Auto"];
// const PARTS = ["Bracket Assy", "Crank Housing", "Gear Shaft", "Cam Cover", "Chassis Mount", "Hub Carrier"];
// const OWNERS = ["R. Kumar", "S. Priya", "M. Elango", "V. Suresh", "A. Divya"];
// const STATUSES = ["Accepted", "Scheduled", "Raised", "Rejected"];
// const LOCATIONS = ["Coimbatore", "Chennai", "Pune", "Sanand"];

// const rows = Array.from({ length: 42 }).map((_, i) => {
//   const daysAgo = i % 8;
//   const d = new Date();
//   d.setDate(d.getDate() - daysAgo);
//   return {
//     id: i + 1,
//     GID: `GID-${2200 + i}`,
//     Customer: CUSTOMERS[i % CUSTOMERS.length],
//     PartName: PARTS[i % PARTS.length],
//     FixtureOwner: OWNERS[i % OWNERS.length],
//     ProductionLocation: LOCATIONS[i % LOCATIONS.length],
//     SampleSubmissionDate: d.toISOString(),
//     TotalNewFixtures: 3 + (i % 5),
//     TotalDuplication: i % 3,
//     NetFixtures: 3 + (i % 5) - (i % 3),
//     NewFixture: STATUSES[i % STATUSES.length],
//     machine: `M-${(i % 6) + 1}`,
//     designer: OWNERS[i % OWNERS.length],
//     draftsman: OWNERS[(i + 2) % OWNERS.length],
//     component_name: PARTS[(i + 1) % PARTS.length],
//   };
// });

// const last7Days = (() => {
//   const buckets = {};
//   for (let i = 7; i >= 0; i--) {
//     const d = new Date();
//     d.setDate(d.getDate() - i);
//     const key = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
//     buckets[key] = { date: key, fixtures: 0, enquiries: 0, cumulative: 0 };
//   }
//   rows.forEach((r) => {
//     const key = new Date(r.SampleSubmissionDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
//     if (buckets[key]) {
//       buckets[key].fixtures += r.NetFixtures;
//       buckets[key].enquiries += 1;
//     }
//   });
//   let running = 0;
//   return Object.values(buckets).map((b) => {
//     running += b.fixtures;
//     return { ...b, cumulative: running };
//   });
// })();

// const STATUS_STYLE = {
//   Accepted: { bg: "#EAF7EE", fg: "#178A3E", dot: "#22C55E" },
//   Scheduled: { bg: "#EAF1FD", fg: "#1D4ED8", dot: "#3B82F6" },
//   Raised: { bg: "#FDF3E7", fg: "#B45309", dot: "#F59E0B" },
//   Rejected: { bg: "#FCEAEA", fg: "#B91C1C", dot: "#EF4444" },
// };

// /* ------------------------------------------------------------------ */
// /*  Brand tokens                                                      */
// /* ------------------------------------------------------------------ */

// const gold = "linear-gradient(135deg, #E9C687 0%, #C9A05C 45%, #9C7A3C 100%)";
// const ink = "#17181C";
// const slate = "#6B7280";
// const border = "#EAE7DF";
// const surface = "#FAFAF8";

// const GoldText = ({ children, style }) => (
//   <span
//     style={{
//       backgroundImage: gold,
//       WebkitBackgroundClip: "text",
//       backgroundClip: "text",
//       color: "transparent",
//       ...style,
//     }}
//   >
//     {children}
//   </span>
// );

// /* ------------------------------------------------------------------ */
// /*  Stat card                                                         */
// /* ------------------------------------------------------------------ */

// function StatCard({ label, value, icon: Icon, delta, accent = false, onClick }) {
//   return (
//     <div
//       onClick={onClick}
//       style={{
//         background: "#FFFFFF",
//         border: accent ? "1px solid transparent" : `1px solid ${border}`,
//         backgroundImage: accent
//           ? `linear-gradient(#FFFFFF,#FFFFFF), ${gold}`
//           : "none",
//         backgroundOrigin: "border-box",
//         backgroundClip: accent ? "padding-box, border-box" : "border-box",
//         borderRadius: 18,
//         padding: "18px 20px",
//         display: "flex",
//         flexDirection: "column",
//         gap: 14,
//         cursor: onClick ? "pointer" : "default",
//         boxShadow: "0 1px 2px rgba(23,24,28,0.04)",
//         transition: "box-shadow 160ms ease, transform 160ms ease",
//       }}
//       onMouseEnter={(e) => {
//         e.currentTarget.style.boxShadow = "0 8px 24px rgba(23,24,28,0.08)";
//         e.currentTarget.style.transform = "translateY(-2px)";
//       }}
//       onMouseLeave={(e) => {
//         e.currentTarget.style.boxShadow = "0 1px 2px rgba(23,24,28,0.04)";
//         e.currentTarget.style.transform = "translateY(0)";
//       }}
//     >
//       <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//         <div
//           style={{
//             width: 40,
//             height: 40,
//             borderRadius: 12,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             backgroundImage: gold,
//           }}
//         >
//           <Icon size={19} color="#fff" strokeWidth={2} />
//         </div>
//         {delta && (
//           <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: "#178A3E" }}>
//             <TrendingUp size={13} /> {delta}
//           </span>
//         )}
//       </div>
//       <div>
//         <div style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", color: slate }}>
//           {label}
//         </div>
//         <div style={{ fontSize: 28, fontWeight: 700, color: ink, marginTop: 4, fontFamily: "'Sora', sans-serif" }}>
//           {value}
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ------------------------------------------------------------------ */
// /*  Main page                                                         */
// /* ------------------------------------------------------------------ */

// export default function CalShopDashboard() {
//   const [navOpen, setNavOpen] = useState(false);
//   const [query, setQuery] = useState("");

//   const stats = useMemo(() => ({
//     totalRecords: rows.length,
//     totalComponents: new Set(rows.map((r) => r.component_name)).size,
//     totalMachines: new Set(rows.map((r) => r.machine)).size,
//     totalDesigners: new Set(rows.map((r) => r.designer)).size,
//     totalDraftsman: new Set(rows.map((r) => r.draftsman)).size,
//   }), []);

//   const filteredRows = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     if (!q) return rows.slice(0, 8);
//     return rows.filter((r) =>
//       [r.Customer, r.GID, r.PartName, r.NewFixture].join(" ").toLowerCase().includes(q)
//     ).slice(0, 8);
//   }, [query]);

//   return (
//     <div style={{ minHeight: "100vh", background: surface, fontFamily: "'Inter', sans-serif", color: ink }}>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
//         * { box-sizing: border-box; }
//         .cs-nav-link { position: relative; padding: 6px 2px; color: #6B7280; font-weight: 500; font-size: 14px; cursor: pointer; transition: color 150ms ease; white-space:nowrap; }
//         .cs-nav-link:hover { color: #17181C; }
//         .cs-nav-link.active { color: #17181C; font-weight: 600; }
//         .cs-nav-link.active::after { content:""; position:absolute; left:0; right:0; bottom:-14px; height:2px; background-image:${gold}; border-radius:2px; }
//         .cs-table-row:hover { background:#FBF8F2; }
//         ::-webkit-scrollbar { height:8px; width:8px; }
//         ::-webkit-scrollbar-thumb { background:#DED8C8; border-radius:8px; }
//       `}</style>

//       {/* ---------- NAVBAR ---------- */}
//       {/* <header
//         style={{
//           position: "sticky", top: 0, zIndex: 20, background: "#FFFFFF",
//           borderBottom: `1px solid ${border}`, padding: "0 24px",
//         }}
//       >
//         <div style={{ maxWidth: 1440, margin: "0 auto", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
//           <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
//             <div style={{ display: "flex", alignItems: "baseline", fontFamily: "'Sora', sans-serif", fontWeight: 800, fontSize: 22, letterSpacing: 0.5 }}>
//               <span style={{ color: ink }}>CAL</span>
//               <GoldText>SHOP</GoldText>
//             </div>
//             <nav style={{ display: "flex", gap: 28 }} className="cs-nav-desktop">
//               <span className="cs-nav-link active">Dashboard</span>
//               <span className="cs-nav-link">Fixtures</span>
//               <span className="cs-nav-link">Enquiry</span>
//               <span className="cs-nav-link">Reports</span>
//             </nav>
//           </div>

//           <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
//             <div style={{
//               display: "flex", alignItems: "center", gap: 8, background: surface,
//               border: `1px solid ${border}`, borderRadius: 10, padding: "7px 12px", width: 220,
//             }} className="cs-search-desktop">
//               <Search size={15} color={slate} />
//               <input
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 placeholder="Search fixtures, GID…"
//                 style={{ border: "none", outline: "none", background: "transparent", fontSize: 13.5, color: ink, width: "100%" }}
//               />
//             </div>
//             <button style={{ background: "none", border: "none", cursor: "pointer", position: "relative" }}>
//               <Bell size={19} color={slate} />
//               <span style={{ position: "absolute", top: -1, right: -1, width: 7, height: 7, borderRadius: "50%", backgroundImage: gold }} />
//             </button>
//             <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 8, borderLeft: `1px solid ${border}` }}>
//               <div style={{
//                 width: 32, height: 32, borderRadius: "50%", backgroundImage: gold,
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "'Sora', sans-serif",
//               }}>
//                 RK
//               </div>
//               <ChevronDown size={14} color={slate} className="cs-search-desktop" />
//             </div>
//             <button
//               onClick={() => setNavOpen((o) => !o)}
//               className="cs-nav-mobile-btn"
//               style={{ display: "none", background: "none", border: "none", cursor: "pointer" }}
//             >
//               {navOpen ? <X size={20} /> : <Menu size={20} />}
//             </button>
//           </div>
//         </div>

//         {navOpen && (
//           <div className="cs-nav-mobile-panel" style={{ display: "flex", flexDirection: "column", gap: 4, paddingBottom: 14 }}>
//             {["Dashboard", "Fixtures", "Enquiry", "Reports"].map((n) => (
//               <span key={n} style={{ padding: "8px 4px", fontSize: 14, fontWeight: 500, color: n === "Dashboard" ? ink : slate }}>{n}</span>
//             ))}
//           </div>
//         )}
//       </header> */}

//       {/* ---------- BODY ---------- */}
//       <main style={{ maxWidth: 1440, margin: "0 auto", padding: "28px 24px 48px" }}>

//         <div style={{ marginBottom: 22 }}>
//           <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 24, fontWeight: 700, margin: 0, color: ink }}>
//             Fixture Traceability <GoldText>Overview</GoldText>
//           </h1>
//           <p style={{ margin: "4px 0 0", fontSize: 13.5, color: slate }}>
//             Live snapshot of fixture records, machine load and design throughput
//           </p>
//         </div>

//         {/* Stat cards */}
//         <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16, marginBottom: 24 }}>
//           <StatCard label="Total Records" value={stats.totalRecords} icon={Database} delta="+4.2%" />
//           <StatCard label="Components" value={stats.totalComponents} icon={Boxes} delta="+1.8%" />
//           <StatCard label="Machines" value={stats.totalMachines} icon={Wrench} />
//           <StatCard label="Designers" value={stats.totalDesigners} icon={Users} />
//           <StatCard label="Draftsman" value={stats.totalDraftsman} icon={FileSignature} />
//           <StatCard label="New Enquiry" value="Open" icon={Inbox} accent onClick={() => {}} />
//         </div>

//         {/* Chart + Table */}
//         <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20 }} className="cs-main-grid">

//           {/* Chart card */}
//           <div
//             style={{
//               background: "#FFFFFF", border: `1px solid ${border}`, borderRadius: 18,
//               padding: "22px 20px 8px", boxShadow: "0 1px 2px rgba(23,24,28,0.04)",
//             }}
//             className="cs-chart-col"
//           >
//             <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 8 }}>
//               <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: 16.5, fontWeight: 700, margin: 0, color: ink }}>
//                 Fixture <GoldText>Analysis</GoldText> — Last 7 Days
//               </h2>
//               <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: slate, background: surface, border: `1px solid ${border}`, borderRadius: 8, padding: "5px 10px" }}>
//                 <LayoutGrid size={13} /> Weekly
//               </div>
//             </div>

//             <ResponsiveContainer width="100%" height={380}>
//               <ComposedChart data={last7Days} margin={{ top: 24, right: 20, left: 0, bottom: 4 }}>
//                 <defs>
//                   <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="0%" stopColor="#E9C687" />
//                     <stop offset="100%" stopColor="#A9793B" />
//                   </linearGradient>
//                   <linearGradient id="areaGold" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="0%" stopColor="#C9A05C" stopOpacity={0.28} />
//                     <stop offset="100%" stopColor="#C9A05C" stopOpacity={0} />
//                   </linearGradient>
//                 </defs>
//                 <CartesianGrid stroke="#EFECE4" strokeDasharray="4 4" vertical={false} />
//                 <XAxis dataKey="date" tick={{ fontSize: 12.5, fill: slate }} tickLine={false} axisLine={{ stroke: border }} />
//                 <YAxis yAxisId="left" tick={{ fontSize: 12, fill: slate }} tickLine={false} axisLine={false} width={34} />
//                 <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: slate }} tickLine={false} axisLine={false} width={30} />
//                 <Tooltip
//                   contentStyle={{ borderRadius: 10, border: `1px solid ${border}`, fontSize: 12.5, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
//                   labelStyle={{ fontWeight: 700, color: ink }}
//                 />
//                 <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 12.5, color: slate }} />
//                 <Bar yAxisId="left" dataKey="fixtures" name="Total Fixtures" fill="url(#barGold)" radius={[6, 6, 0, 0]} barSize={30}>
//                   <LabelList dataKey="fixtures" position="top" style={{ fontSize: 11, fill: "#9C7A3C", fontWeight: 600 }} />
//                 </Bar>
//                 <Area yAxisId="left" type="monotone" dataKey="cumulative" name="Cumulative Fixtures" stroke="#C9A05C" strokeWidth={2} fill="url(#areaGold)" />
//                 <Line yAxisId="right" type="monotone" dataKey="enquiries" name="Enquiries" stroke={ink} strokeWidth={2.5} dot={{ r: 4, fill: ink }} activeDot={{ r: 6 }} />
//               </ComposedChart>
//             </ResponsiveContainer>
//           </div>

//           {/* Table card */}
//           <div
//             style={{
//               background: "#FFFFFF", border: `1px solid ${border}`, borderRadius: 18,
//               boxShadow: "0 1px 2px rgba(23,24,28,0.04)", display: "flex", flexDirection: "column", overflow: "hidden",
//             }}
//             className="cs-table-col"
//           >
//             <div style={{ padding: "20px 20px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//               <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: 16.5, fontWeight: 700, margin: 0, color: ink }}>
//                 Recent <GoldText>Fixtures</GoldText>
//               </h2>
//               <ClipboardList size={16} color={slate} />
//             </div>
//             <div style={{ overflowY: "auto", maxHeight: 380, padding: "0 8px 8px" }}>
//               <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
//                 <thead>
//                   <tr>
//                     {["Customer", "GID", "Net Fx", "Status"].map((h) => (
//                       <th key={h} style={{
//                         textAlign: h === "GID" || h === "Net Fx" ? "center" : "left",
//                         padding: "8px 10px", fontSize: 11.5, fontWeight: 700, color: slate,
//                         textTransform: "uppercase", letterSpacing: 0.4, position: "sticky", top: 0,
//                         background: "#FFFFFF", borderBottom: `1px solid ${border}`,
//                       }}>
//                         {h}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredRows.map((r) => {
//                     const s = STATUS_STYLE[r.NewFixture];
//                     return (
//                       <tr key={r.id} className="cs-table-row" style={{ borderBottom: `1px solid #F3F1EA` }}>
//                         <td style={{ padding: "10px", fontWeight: 500, color: ink }}>{r.Customer}</td>
//                         <td style={{ padding: "10px", textAlign: "center", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: slate }}>{r.GID}</td>
//                         <td style={{ padding: "10px", textAlign: "center", fontWeight: 600, color: ink }}>{r.NetFixtures}</td>
//                         <td style={{ padding: "10px", textAlign: "center" }}>
//                           <span style={{
//                             display: "inline-flex", alignItems: "center", gap: 6, background: s.bg, color: s.fg,
//                             fontSize: 11.5, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
//                           }}>
//                             <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />
//                             {r.NewFixture}
//                           </span>
//                         </td>
//                       </tr>
//                     );
//                   })}
//                   {filteredRows.length === 0 && (
//                     <tr><td colSpan={4} style={{ padding: 24, textAlign: "center", color: slate, fontSize: 13 }}>No fixtures match “{query}”</td></tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </main>

//       <style>{`
//         @media (min-width: 1024px) {
//           .cs-main-grid { grid-template-columns: 1.4fr 1fr !important; align-items: stretch; }
//           .cs-table-col { max-height: none; }
//         }
//         @media (max-width: 767px) {
//           .cs-nav-desktop, .cs-search-desktop { display: none !important; }
//           .cs-nav-mobile-btn { display: block !important; }
//         }
//         @media (min-width: 768px) {
//           .cs-nav-mobile-panel { display: none !important; }
//         }
//       `}</style>
//     </div>
//   );
// }
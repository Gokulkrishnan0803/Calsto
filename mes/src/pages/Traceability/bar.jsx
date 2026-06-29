import React, { useEffect, useState, useRef } from "react";
import { Button, message, Flex, Grid, Input } from "antd";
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
  CartesianGrid,
  Tooltip
} from "recharts";
import NonFixture from "./Non-Fixture";


const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
  AllCommunityModule
]);

const StatCard = ({ title, value, color, trendData, icon }) => {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 20,
        height: 160,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow:
          "0 4px 10px rgba(0,0,0,0.06), 0 12px 30px rgba(0,0,0,0.10)"
      }}
    >
      {/* TOP */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div style={{ color: "#777", fontSize: 10 }}>
            {title}
          </div>

          {/* ICON */}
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
        </div>

        <div style={{ fontSize: 25, fontWeight: 600 }}>
          {value}
        </div>
      </div>

      {/* LINE */}
      <div style={{ height: 60 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendData}>
            <XAxis hide />
            <YAxis hide />

            <Line
              type="linear"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              dot={false}
              strokeLinecap="round"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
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
  const isAdmin = username == "Admin";



  const getFilterType = (key) => {
    if (
      key.toLowerCase().includes("id") ||
      key.toLowerCase().includes("qty")
    ) {
      return { filter: "agNumberColumnFilter" };
    }

    if (
      key.toLowerCase().includes("date") ||
      key.toLowerCase().includes("time")
    ) {
      return { filter: "agDateColumnFilter" };
    }

    return { filter: "agTextColumnFilter" };
  };

  // const fetchData = async () => {
  //   try {
  //     if (projectDetails) {
  //       let payload = {};

  //       if (projectDetails > 0 && selected != null) {


  //         payload = {
  //           part: selected?.BOM.toString() || "",
  //           view: "",
  //         };
  //       } else {
  //         payload = {
  //           part: "",
  //           view: viewsName,
  //         };
  //       }

  //       const res = await Project(payload);
  //       const rowData = res?.data?.data || [];

  //       setData(rowData);
  //       setOriginalData(JSON.parse(JSON.stringify(rowData)));

  //       if (rowData.length > 0) {
  //         const requiredKeys = [
  //           "BOM_Name",
  //           "Part_Number",
  //           "Description",
  //           "Length",
  //           "Width",
  //           "Thickness",
  //           "Unit_Weight",
  //           "Total_Weight",
  //           "Colour",
  //           "Quantity",
  //           "Complete",
  //           "Pending",
  //           "Status",
  //           "JobCardNo",
  //         ];

  //         const dynamicCols = requiredKeys.map((key) => ({
  //           field: key,

  //           valueFormatter: (params) => {
  //             if (key.toLowerCase().includes("time")) {
  //               return params.value
  //                 ? new Date(params.value).toLocaleString()
  //                 : "";
  //             }

  //             return params.value;
  //           },

  //           filter: "agMultiColumnFilter",
  //           filterParams: {
  //             filters: [
  //               { filter: "agSetColumnFilter" },
  //               getFilterType(key),
  //             ],
  //           },
  //         }));

  //         setColumnDef(dynamicCols);
  //       }
  //     }
  //   } catch (err) {
  //     message.error("Failed to fetch data");
  //   }
  // };

  // useEffect(() => {
  //   if (!isAdmin) {
  //     if (location) {
  //       fetchData();
  //     }
  //   }
  // }, [selected, viewsName, projectDetails, location]);

  // useEffect(() => {
  //   setSelected(null);
  //   setSelectedRow(null);
  // }, [location]);

  const fetchFixtureData = async (data) => {
    try {
      const res = await getFixtureData();
      console.log(res.data?.data)
      setData(res.data?.data);
      if (res.data?.data.length > 0) {
        const requiredKeys = [
          "date",
          "segment",
          "customer",
          "component_name",
          "project_co_ordinator",
          "production_team",
          "location",
          "fixture_type",
          "opn_number",
          "machine",
          "qty",
          "designer",
          "draftsman",
          "status",
          "fixture_number",
          "fixture_model"
          , "remark"
        ];

        const dynamicCols = requiredKeys.map((key) => ({
          field: key,

          valueFormatter: (params) => {
            if (key.toLowerCase().includes("time")) {
              return params.value
                ? new Date(params.value).toLocaleString()
                : "";
            }

            return params.value;
          },

          filter: "agMultiColumnFilter",
          filterParams: {
            filters: [
              { filter: "agSetColumnFilter" },
              getFilterType(key),
            ],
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
    .map(([date, designers]) => ({
      date,
      value: designers.size,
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

  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5,1fr)",
          gap: 20,
          marginBottom: 20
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
      <div
        style={{
          display: "flex",
          height: "100vh",
          overflow: "hidden",
        }}
      >

        {!isAdmin ?
          <>

           <div
  style={{
    background: "#fff",
    borderRadius: "16px",
    padding: "16px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
  }}
>
  {/* Toolbar */}
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "16px",
      marginBottom: "16px",
    }}
  >
    <div style={{ flex: 1 }}>
      <Input.Search
        size="large"
        placeholder="Search all columns..."
        allowClear
        value={searchText}
        onChange={(e) => {
          const value = e.target.value;
          setSearchText(value);

          if (gridRef.current?.api) {
            gridRef.current.api.setGridOption(
              "quickFilterText",
              value
            );
          }
        }}
      />
    </div>

    <Button
      type="primary"
      size="large"
      icon={<PlusOutlined />}
      onClick={() => navigate("/add1")}
      style={{
        background:
          "linear-gradient(135deg,#01275c,#0d6efd)",
        border: "none",
        borderRadius: "10px",
        fontWeight: 600,
      }}
    >
      New
    </Button>
  </div>

  {/* Grid */}
  <div
    className="ag-theme-alpine custom-grid"
    style={{
      height: "70vh",
      width: "100%",
      borderRadius: "12px",
      overflow: "hidden",
    }}
  >
    <AgGridReact
      ref={gridRef}
      rowData={data}
      columnDefs={columnDefs}
      pagination={true}
      paginationPageSize={15}
      paginationPageSizeSelector={[15, 25, 50, 100]}
      animateRows={true}
      rowSelection="single"
      rowNumbers={true}
      defaultColDef={{
        sortable: true,
        filter: true,
        floatingFilter: true,
        resizable: true,
      }}
      onRowClicked={(params) => {
        params.node.setSelected(true);
        setSelectedRow(params.data);
      }}
      onGridReady={onGridReady}
      onFilterChanged={onFilterChanged}
    />
  </div>
</div>
          </>
          :
          <>
            <NonFixture />
          </>}
      </div>
    </>
  );
}


























// import React, { useEffect, useState, useRef } from "react";
// import { Button, message, Flex, Grid, Input } from "antd";
// import { AgGridReact } from "ag-grid-react";
// import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";
// import { Alarm, Project, Views } from "../../../../container/src/service/api";
// import LotScreen from "./LotScreen";
// import ProjectDetails from "./ProjectDet";
// import Navbar from "./Navbar";
// import { useLocation } from "react-router-dom";
// import { getFixtureData } from "../../services/api";
// import {
//   PlusOutlined,
//   MenuFoldOutlined,
//   MenuUnfoldOutlined,
//   FolderOutlined,
//   AppstoreOutlined,
//   DatabaseOutlined,
//   ToolOutlined,
//   UserOutlined,
//   FileTextOutlined
// } from "@ant-design/icons";
// import { useNavigate } from "react-router-dom";
// import {
//   PieChart,
//   Pie,
//   Cell,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   CartesianGrid,
//   Tooltip
// } from "recharts";
// import NonFixture from "./Non-Fixture";


// const { useBreakpoint } = Grid;

// ModuleRegistry.registerModules([
//   AllCommunityModule,
//   SetFilterModule,
//   MultiFilterModule,
// ]);

// const StatCard = ({ title, value, color, trendData, icon }) => {
//   return (
//     <div
//       style={{
//         background: "#fff",
//         borderRadius: 16,
//         padding: 20,
//         height: 160,
//         display: "flex",
//         flexDirection: "column",
//         justifyContent: "space-between",
//         boxShadow:
//           "0 4px 10px rgba(0,0,0,0.06), 0 12px 30px rgba(0,0,0,0.10)"
//       }}
//     >
//       {/* TOP */}
//       <div>
//         <div
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center"
//           }}
//         >
//           <div style={{ color: "#777", fontSize: 10 }}>
//             {title}
//           </div>

//           {/* ICON */}
//           <div
//             style={{
//               width: 36,
//               height: 36,
//               borderRadius: 10,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               background: `${color}15`
//             }}
//           >
//             {getIcon(icon, color)}
//           </div>
//         </div>

//         <div style={{ fontSize: 25, fontWeight: 600 }}>
//           {value}
//         </div>
//       </div>

//       {/* LINE */}
//       <div style={{ height: 60 }}>
//         <ResponsiveContainer width="100%" height="100%">
//           <LineChart data={trendData}>
//             <XAxis hide />
//             <YAxis hide />

//             <Line
//               type="linear"
//               dataKey="value"
//               stroke={color}
//               strokeWidth={2.5}
//               dot={false}
//               strokeLinecap="round"
//             />
//           </LineChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// };

// const getIcon = (type, color) => {
//   const style = { fontSize: 20, color };

//   switch (type) {
//     case "records":
//       return <DatabaseOutlined style={style} />;
//     case "components":
//       return <AppstoreOutlined style={style} />;
//     case "machines":
//       return <ToolOutlined style={style} />;
//     case "designers":
//       return <UserOutlined style={style} />;
//     case "draftsman":
//       return <FileTextOutlined style={style} />;
//     default:
//       return null;
//   }
// };

// export default function BarcodeTracePage() {
//   const screens = useBreakpoint();
//   const isMobile = !screens.md;
//   const navigate = useNavigate();
//   const [data, setData] = useState([]);
//   const [originalData, setOriginalData] = useState([]);
//   const [editedRows, setEditedRows] = useState({});
//   const gridRef = useRef();
//   const [columnDefs, setColumnDefs] = useState([]);
//   const [columnDef, setColumnDef] = useState([]);

//   const [selectedRow, setSelectedRow] = useState(null);
//   const [rowCount, setRowCount] = useState(0);
//   const [selected, setSelected] = useState(null);
//   const [searchText, setSearchText] = useState("");
//   const location = useLocation();

//   const viewsName = location.state?.viewsName;
//   const projectDetails = location.state?.projectDetails;

//   const username = sessionStorage.getItem("username")?.trim();
//   const isAdmin = username == "Admin";



//   const getFilterType = (key) => {
//     if (
//       key.toLowerCase().includes("id") ||
//       key.toLowerCase().includes("qty")
//     ) {
//       return { filter: "agNumberColumnFilter" };
//     }

//     if (
//       key.toLowerCase().includes("date") ||
//       key.toLowerCase().includes("time")
//     ) {
//       return { filter: "agDateColumnFilter" };
//     }

//     return { filter: "agTextColumnFilter" };
//   };

//   // const fetchData = async () => {
//   //   try {
//   //     if (projectDetails) {
//   //       let payload = {};

//   //       if (projectDetails > 0 && selected != null) {


//   //         payload = {
//   //           part: selected?.BOM.toString() || "",
//   //           view: "",
//   //         };
//   //       } else {
//   //         payload = {
//   //           part: "",
//   //           view: viewsName,
//   //         };
//   //       }

//   //       const res = await Project(payload);
//   //       const rowData = res?.data?.data || [];

//   //       setData(rowData);
//   //       setOriginalData(JSON.parse(JSON.stringify(rowData)));

//   //       if (rowData.length > 0) {
//   //         const requiredKeys = [
//   //           "BOM_Name",
//   //           "Part_Number",
//   //           "Description",
//   //           "Length",
//   //           "Width",
//   //           "Thickness",
//   //           "Unit_Weight",
//   //           "Total_Weight",
//   //           "Colour",
//   //           "Quantity",
//   //           "Complete",
//   //           "Pending",
//   //           "Status",
//   //           "JobCardNo",
//   //         ];

//   //         const dynamicCols = requiredKeys.map((key) => ({
//   //           field: key,

//   //           valueFormatter: (params) => {
//   //             if (key.toLowerCase().includes("time")) {
//   //               return params.value
//   //                 ? new Date(params.value).toLocaleString()
//   //                 : "";
//   //             }

//   //             return params.value;
//   //           },

//   //           filter: "agMultiColumnFilter",
//   //           filterParams: {
//   //             filters: [
//   //               { filter: "agSetColumnFilter" },
//   //               getFilterType(key),
//   //             ],
//   //           },
//   //         }));

//   //         setColumnDef(dynamicCols);
//   //       }
//   //     }
//   //   } catch (err) {
//   //     message.error("Failed to fetch data");
//   //   }
//   // };

//   // useEffect(() => {
//   //   if (!isAdmin) {
//   //     if (location) {
//   //       fetchData();
//   //     }
//   //   }
//   // }, [selected, viewsName, projectDetails, location]);

//   // useEffect(() => {
//   //   setSelected(null);
//   //   setSelectedRow(null);
//   // }, [location]);

//   const fetchFixtureData = async (data) => {
//     try {
//       const res = await getFixtureData();
//       console.log(res.data?.data)
//       setData(res.data?.data);
//       if (res.data?.data.length > 0) {
//         const requiredKeys = [
//           "date",
//           "segment",
//           "customer",
//           "component_name",
//           "project_co_ordinator",
//           "production_team",
//           "location",
//           "fixture_type",
//           "opn_number",
//           "machine",
//           "qty",
//           "designer",
//           "draftsman",
//           "status",
//           "fixture_number",
//           "fixture_model"
//           , "remark"
//         ];

//         const dynamicCols = requiredKeys.map((key) => ({
//           field: key,

//           valueFormatter: (params) => {
//             if (key.toLowerCase().includes("time")) {
//               return params.value
//                 ? new Date(params.value).toLocaleString()
//                 : "";
//             }

//             return params.value;
//           },

//           filter: "agMultiColumnFilter",
//           filterParams: {
//             filters: [
//               { filter: "agSetColumnFilter" },
//               getFilterType(key),
//             ],
//           },
//         }));

//         setColumnDefs(dynamicCols);
//       }
//     } catch (err) {
//       message.error("Failed to fetch data");
//     }
//   };
//   useEffect(() => {
//     // if (isAdmin) {
//     fetchFixtureData();
//     // }
//   }, [])
//   const onGridReady = (params) => {
//     setRowCount(params.api.getDisplayedRowCount());
//   };

//   const onFilterChanged = (params) => {
//     setRowCount(params.api.getDisplayedRowCount());
//   };

//   const dashboardStats = {
//     totalRecords: data.length,
//     totalComponents: [...new Set(data.map(x => x.component_name))].length,
//     totalMachines: [...new Set(data.map(x => x.machine))].length,
//     totalDesigners: [...new Set(data.map(x => x.designer))].length,
//     totalDraftsman: [...new Set(data.map(x => x.draftsman))].length,
//   };



//   const totalRecordTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date) return acc;

//       const date = new Date(row.date).toLocaleDateString();
//       acc[date] = (acc[date] || 0) + 1;

//       return acc;
//     }, {})
//   ).map(([date, count]) => ({
//     date,
//     value: count,
//   }));

//   const machineTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.machine) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.machine);

//       return acc;
//     }, {})
//   ).map(([date, machines]) => ({
//     date,
//     value: machines.size,
//   }));

//   const componentTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.component_name) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.component_name);

//       return acc;
//     }, {})
//   ).map(([date, components]) => ({
//     date,
//     value: components.size,
//   }));

//   const designerTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.designer) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.designer);

//       return acc;
//     }, {})
//   )
//     .map(([date, designers]) => ({
//       date,
//       value: designers.size,
//     }))
//     .sort((a, b) => new Date(a.date) - new Date(b.date));

//   const draftsmanTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.draftsman) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.draftsman);

//       return acc;
//     }, {})
//   )
//     .map(([date, draftsmen]) => ({
//       date,
//       value: draftsmen.size,
//     }))
//     .sort((a, b) => new Date(a.date) - new Date(b.date));

//   return (
//     <>
//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(5,1fr)",
//           gap: 20,
//           marginBottom: 20
//         }}
//       >
//         <StatCard
//           title="Total Records"
//           value={dashboardStats.totalRecords}
//           color="#3B82F6"
//           trendData={totalRecordTrend}
//           icon="records"
//         />

//         <StatCard
//           title="Total Components"
//           value={dashboardStats.totalComponents}
//           color="#22C55E"
//           trendData={componentTrend}
//           icon="components"
//         />

//         <StatCard
//           title="Total Machines"
//           value={dashboardStats.totalMachines}
//           color="#A855F7"
//           trendData={machineTrend}
//           icon="machines"
//         />

//         <StatCard
//           title="Total Designers"
//           value={dashboardStats.totalDesigners}
//           color="#F59E0B"
//           trendData={designerTrend}
//           icon="designers"
//         />

//         <StatCard
//           title="Total Draftsman"
//           value={dashboardStats.totalDraftsman}
//           color="#06B6D4"
//           trendData={draftsmanTrend}
//           icon="draftsman"
//         />
//       </div>
//       <div
//         style={{
//           display: "flex",
//           height: "100vh",
//           overflow: "hidden",
//         }}
//       >

//         {!isAdmin ?
//           <>

//             <div
//               className="ag-theme-alpine"
//               style={{
//                 width: "100%",
//                 height: "auto",
//               }}
//             >
//               <div
//                 style={{
//                   display: "flex",
//                   gap: "20px",
//                   justifyContent: "space-between",
//                   alignItems: "center",
//                   width: "100%",
//                   marginBottom: "10px",
//                 }}
//               >
//                 <div style={{ flex: 1 }}>
//                   <Input.Search
//                     placeholder="Search all columns..."
//                     allowClear
//                     value={searchText}
//                     onChange={(e) => {
//                       const value = e.target.value;
//                       setSearchText(value);

//                       if (gridRef.current?.api) {
//                         gridRef.current.api.setGridOption(
//                           "quickFilterText",
//                           value
//                         );
//                       }
//                     }}
//                     style={{ width: "100%" }}
//                   />
//                 </div>

//                 <Button
//                   type="primary"
//                   icon={<PlusOutlined />}
//                   onClick={() => navigate("/add1")}
//                   style={{
//                     backgroundColor: "rgb(1, 39, 92)",
//                     borderRadius: "8px",
//                     color: "white",
//                     flexShrink: 0,
//                   }}
//                 >
//                   New
//                 </Button>
//               </div>
//               <AgGridReact
//                 ref={gridRef}
//                 rowData={data}
//                 columnDefs={columnDefs}
//                 domLayout="normal"
//                 defaultColDef={{
//                   sortable: true,
//                   filter: true,
//                   floatingFilter: true,

//                 }}
//                 rowSelection="single"
//                 rowNumbers={true}
//                 onRowClicked={(params) => {
//                   params.node.setSelected(true);
//                   setSelectedRow(params.data);
//                 }}
//                 onGridReady={onGridReady}
//                 onFilterChanged={onFilterChanged}
//               />
//             </div>
//           </>
//           :
//           <>
//             <NonFixture />
//           </>}
//       </div>
//     </>
//   );
// }


















// import React, { useEffect, useState, useRef } from "react";
// import { Button, message, Flex, Grid, Input, Progress, Card, Typography } from "antd";
// import { AgGridReact } from "ag-grid-react";
// import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";
// import { Alarm, Project, Views } from "../../../../container/src/service/api";
// import LotScreen from "./LotScreen";
// import ProjectDetails from "./ProjectDet";
// import Navbar from "./Navbar";
// import { useLocation } from "react-router-dom";
// import { getFixtureData } from "../../services/api";
// import {
//   PlusOutlined,
//   MenuFoldOutlined,
//   MenuUnfoldOutlined,
//   FolderOutlined,
//   AppstoreOutlined,
//   DatabaseOutlined,
//   ToolOutlined,
//   UserOutlined,
//   FileTextOutlined
// } from "@ant-design/icons";
// import { useNavigate } from "react-router-dom";
// import {
//   PieChart,
//   Pie,
//   Cell,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   ResponsiveContainer,
//   LineChart,
//   Line,

//   Tooltip,
//   AreaChart,
//   Area,
//   CartesianGrid,
// } from "recharts";
// import NonFixture from "./Non-Fixture";
// import Design from "./Design";


// const { useBreakpoint } = Grid;

// ModuleRegistry.registerModules([
//   AllCommunityModule,
// ]);

// const StatCard = ({ title, value, color, trendData, icon }) => {
//   return (
//     <div
//       style={{
//         background: "#fff",
//         borderRadius: 16,
//         padding: 20,
//         height: 160,
//         display: "flex",
//         flexDirection: "column",
//         justifyContent: "space-between",

//       }}
//     >
//       {/* TOP */}
//       <div>
//         <div
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center"
//           }}
//         >
//           <div style={{ color: "#777", fontSize: 10 }}>
//             {title}
//           </div>

//           {/* ICON */}
//           <div
//             style={{
//               width: 36,
//               height: 36,
//               borderRadius: 10,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               background: `${color}15`
//             }}
//           >
//             {getIcon(icon, color)}
//           </div>
//         </div>

//         <div style={{ fontSize: 25, fontWeight: 600 }}>
//           {value}
//         </div>
//       </div>

//       {/* LINE */}
//       <div style={{ height: 60 }}>

//         <ResponsiveContainer width="100%" height="100%">
//           <AreaChart data={trendData}>
//             <defs>
//               <linearGradient id="mountainGradient" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="5%" stopColor={color} stopOpacity={0.4} />
//                 <stop offset="95%" stopColor={color} stopOpacity={0.05} />
//               </linearGradient>
//             </defs>

//             <Area
//               type="linear"
//               dataKey="value"
//               stroke={color}
//               strokeWidth={2.5}
//               fill="url(#mountainGradient)"
//             />
//           </AreaChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// };

// const getIcon = (type, color) => {
//   const style = { fontSize: 20, color };

//   switch (type) {
//     case "records":
//       return <DatabaseOutlined style={style} />;
//     case "components":
//       return <AppstoreOutlined style={style} />;
//     case "machines":
//       return <ToolOutlined style={style} />;
//     case "designers":
//       return <UserOutlined style={style} />;
//     case "draftsman":
//       return <FileTextOutlined style={style} />;
//     default:
//       return null;
//   }
// };

// export default function BarcodeTracePage() {
//   const screens = useBreakpoint();
//   const isMobile = !screens.md;
//   const navigate = useNavigate();
//   const [data, setData] = useState([]);
//   const [originalData, setOriginalData] = useState([]);
//   const [editedRows, setEditedRows] = useState({});
//   const gridRef = useRef();
//   const [columnDefs, setColumnDefs] = useState([]);
//   const [columnDef, setColumnDef] = useState([]);

//   const [selectedRow, setSelectedRow] = useState(null);
//   const [rowCount, setRowCount] = useState(0);
//   const [selected, setSelected] = useState(null);
//   const [searchText, setSearchText] = useState("");
//   const location = useLocation();

//   const viewsName = location.state?.viewsName;
//   const projectDetails = location.state?.projectDetails;

//   const username = sessionStorage.getItem("username")?.trim();
//   const isAdmin = username == "Admin";

// const [windowHeight, setWindowHeight] = useState(window.innerHeight);
// console.log(windowHeight)
// useEffect(() => {
//   const handleResize = () => {
//     setWindowHeight(window.innerHeight);
//   };

//   window.addEventListener("resize", handleResize);

//   return () => {
//     window.removeEventListener("resize", handleResize);
//   };
// }, []);

//   const getFilterType = (key) => {
//     const lowerKey = key.toLowerCase();

//     if (
//       lowerKey.includes("id") ||
//       lowerKey.includes("qty") ||
//       lowerKey.includes("quantity")
//     ) {
//       return "agNumberColumnFilter";
//     }

//     if (
//       lowerKey.includes("date") ||
//       lowerKey.includes("time")
//     ) {
//       return "agDateColumnFilter";
//     }

//     return "agTextColumnFilter";
//   };

//   const fetchFixtureData = async (data) => {
//     try {
//       const res = await getFixtureData();
//       console.log(res.data?.data)
//       setData(res.data?.data);
//       if (res.data?.data.length > 0) {
//         const requiredKeys = [
//           "date",
//           "segment",
//           "customer",
//           "component_name",
//           "project_co_ordinator",
//           "production_team",
//           "location",
//           "fixture_type",
//           "opn_number",
//           "machine",
//           "qty",
//           "designer",
//           "draftsman",
//           "status",
//           "fixture_number",
//           "fixture_model"
//           , "remark"
//         ];

//         const dynamicCols = requiredKeys.map((key) => ({
//           field: key,
//           sortable: true,
//           filter: getFilterType(key),
//           floatingFilter: true,
//           resizable: true,

//           valueFormatter: (params) => {
//             if (
//               key.toLowerCase().includes("date") ||
//               key.toLowerCase().includes("time")
//             ) {
//               return params.value
//                 ? new Date(params.value).toLocaleString()
//                 : "";
//             }

//             return params.value;
//           },
//         }));

//         setColumnDefs(dynamicCols);
//       }
//     } catch (err) {
//       message.error("Failed to fetch data");
//     }
//   };
//   useEffect(() => {
//     // if (isAdmin) {
//     fetchFixtureData();
//     // }
//   }, [])
//   const onGridReady = (params) => {
//     setRowCount(params.api.getDisplayedRowCount());
//   };

//   const onFilterChanged = (params) => {
//     setRowCount(params.api.getDisplayedRowCount());
//   };

//   const dashboardStats = {
//     totalRecords: data.length,
//     totalComponents: [...new Set(data.map(x => x.component_name))].length,
//     totalMachines: [...new Set(data.map(x => x.machine))].length,
//     totalDesigners: [...new Set(data.map(x => x.designer))].length,
//     totalDraftsman: [...new Set(data.map(x => x.draftsman))].length,
//   };



//   const totalRecordTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date) return acc;

//       const date = new Date(row.date).toLocaleDateString();
//       acc[date] = (acc[date] || 0) + 1;

//       return acc;
//     }, {})
//   ).map(([date, count]) => ({
//     date,
//     value: count,
//   }));

//   const machineTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.machine) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.machine);

//       return acc;
//     }, {})
//   ).map(([date, machines]) => ({
//     date,
//     value: machines.size,
//   }));

//   const componentTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.component_name) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.component_name);

//       return acc;
//     }, {})
//   ).map(([date, components]) => ({
//     date,
//     value: components.size,
//   }));

//   const designerTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.designer) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.designer);

//       return acc;
//     }, {})
//   )
//     .map(([date, designer]) => ({
//       date,
//       value: designer.size,
//     }))
//     .sort((a, b) => new Date(a.date) - new Date(b.date));

//   const draftsmanTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.draftsman) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.draftsman);

//       return acc;
//     }, {})
//   )
//     .map(([date, draftsmen]) => ({
//       date,
//       value: draftsmen.size,
//     }))
//     .sort((a, b) => new Date(a.date) - new Date(b.date));

//   const groupCount = (key) => {
//     return data.reduce((acc, row) => {
//       const value = row[key] || "Unknown";
//       acc[value] = (acc[value] || 0) + 1;
//       return acc;
//     }, {});
//   };
//   const COLORS = ["#3B82F6", "#22C55E", "#F59E0B", "#A855F7", "#EF4444"];
//   const segmentData = Object.entries(
//     data.reduce((acc, row) => {
//       const key = row.segment || "Unknown";
//       acc[key] = (acc[key] || 0) + 1;
//       return acc;
//     }, {})
//   ).map(([name, value]) => ({
//     name,
//     value,
//   }));

//   const locationData = Object.entries(groupCount("location"))
//     .map(([name, value]) => ({ name, value }))
//     .sort((a, b) => b.value - a.value);

//   return (
//     <>
//       {/* TOP STATS */}
//       {isAdmin ?
//         <div style={{ padding: 10 }}>
//           <div
//             style={{
//               display: "grid",
//               gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
//               gap: 20,
//               marginBottom: 30,
//             }}
//           >
//             <StatCard
//               title="Total Records"
//               value={dashboardStats.totalRecords}
//               color="#3B82F6"
//               trendData={totalRecordTrend}
//               icon="records"
//             />

//             <StatCard
//               title="Total Components"
//               value={dashboardStats.totalComponents}
//               color="#22C55E"
//               trendData={componentTrend}
//               icon="components"
//             />

//             <StatCard
//               title="Total Machines"
//               value={dashboardStats.totalMachines}
//               color="#A855F7"
//               trendData={machineTrend}
//               icon="machines"
//             />

//             <StatCard
//               title="Total Designers"
//               value={dashboardStats.totalDesigners}
//               color="#F59E0B"
//               trendData={designerTrend}
//               icon="designers"
//             />

//             <StatCard
//               title="Total Draftsman"
//               value={dashboardStats.totalDraftsman}
//               color="#06B6D4"
//               trendData={draftsmanTrend}
//               icon="draftsman"
//             />
//           </div>
//           <div
//             style={{
//               display: "flex",
//               justifyContent: "space-between",
//               alignItems: "center",
//               gap: 16,
//               marginBottom: 16,
//               marginTop: 10,
//               flexWrap: "wrap",
//             }}
//           >
//             <div
//               style={{
//                 flex: "1 1 300px",
//                 minWidth: 250,
//               }}
//             >
//               <Input.Search
//                 size="large"
//                 placeholder="Search all columns..."
//                 allowClear
//                 value={searchText}
//                 onChange={(e) => {
//                   const value = e.target.value;
//                   setSearchText(value);

//                   gridRef.current?.api?.setGridOption(
//                     "quickFilterText",
//                     value
//                   );
//                 }}
//               />
//             </div>

//             <Button
//               type="primary"
//               size="large"
//               icon={<PlusOutlined />}
//               onClick={() => navigate("/add1")}
//               style={{
//                 background: "linear-gradient(135deg,#01275c,#0d6efd)",
//                 border: "none",
//                 borderRadius: 10,
//                 fontWeight: 600,
//                 whiteSpace: "nowrap",
//               }}
//             >
//               New Fixture
//             </Button>
//           </div>



//           <div
//             style={{
//               display: "flex",
//               flexDirection: "column",
//               overflow: "hidden",
//             }}
//           >



//             <div
//               style={{
//                 width: "100%",
//                 display: "flex",
//                 flexWrap: "wrap",
//                 gap: 20,
//                 alignItems: "flex-start",
//               }}
//             >
//               {/* LEFT PANEL */}


//               {/* RIGHT PANEL */}
//               <div
//                 style={{
//                   flex: "2 1 700px",
//                   minWidth: 320,
//                 }}
//               >
//                 <div
//                   className="ag-theme-alpine custom-grid"
//                   style={{
//                     width: "100%",
//                     borderRadius: 16,
//                     overflow: "hidden",
//                     height: `${windowHeight - 280}px`,
//                   }}
//                 >
//                   <AgGridReact
//                     ref={gridRef}
//                     rowData={data}
//                     columnDefs={columnDefs}
//                     // defaultColDef={defaultColDef}
//                     rowSelection="single"
//                     animateRows={true}
                   
//                     onGridReady={onGridReady}
//                     onFilterChanged={onFilterChanged}
//                     onRowClicked={(params) => {
//                       params.node.setSelected(true);
//                       setSelectedRow(params.data);
//                     }}
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//         : (
//           <Design />
//         )}

//     </>
//   );
// }
















// import React, { useEffect, useState, useRef } from "react";
// import { Button, message, Flex, Grid, Input, Progress, Card, Typography } from "antd";
// import { AgGridReact } from "ag-grid-react";
// import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";
// import { Alarm, Project, Views } from "../../../../container/src/service/api";
// import LotScreen from "./LotScreen";
// import ProjectDetails from "./ProjectDet";
// import Navbar from "./Navbar";
// import { useLocation } from "react-router-dom";
// import { getFixtureData } from "../../services/api";
// import {
//   PlusOutlined,
//   MenuFoldOutlined,
//   MenuUnfoldOutlined,
//   FolderOutlined,
//   AppstoreOutlined,
//   DatabaseOutlined,
//   ToolOutlined,
//   UserOutlined,
//   FileTextOutlined
// } from "@ant-design/icons";
// import { useNavigate } from "react-router-dom";
// import {
//   PieChart,
//   Pie,
//   Cell,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   ResponsiveContainer,
//   LineChart,
//   Line,

//   Tooltip,
//   AreaChart,
//   Area,
//   CartesianGrid,
// } from "recharts";
// import NonFixture from "./Non-Fixture";
// import Design from "./Design";


// const { useBreakpoint } = Grid;

// ModuleRegistry.registerModules([
//   AllCommunityModule,
// ]);

// const StatCard = ({ title, value, color, trendData, icon }) => {
//   return (
//     <div
//       style={{
//         background: "#fff",
//         borderRadius: 16,
//         padding: 20,
//       }}
//     >
//       {/* TOP */}
//       <div>
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap:20
//           }}
//         >
//           <div style={{ display: 'flex',gap:5 }}>
//             <div
//               style={{
//                 width: 36,
//                 height: 36,
//                 borderRadius: 10,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 background: `${color}15`
//               }}
//             >
//               {getIcon(icon, color)}
//             </div>
//             <div style={{ color: "#777", fontSize: 15,display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center", }}>
//               {title}
//             </div>

//             {/* ICON */}

//           </div>
//           <div style={{ fontSize: 25, fontWeight: 600 }}>
//             {value}
//           </div>
//         </div>


//       </div>

//       {/* LINE */}
//       {/* <div style={{ height: 60 }}>

//         <ResponsiveContainer width="100%" height="100%">
//           <AreaChart data={trendData}>
//             <defs>
//               <linearGradient id="mountainGradient" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="5%" stopColor={color} stopOpacity={0.4} />
//                 <stop offset="95%" stopColor={color} stopOpacity={0.05} />
//               </linearGradient>
//             </defs>

//             <Area
//               type="linear"
//               dataKey="value"
//               stroke={color}
//               strokeWidth={2.5}
//               fill="url(#mountainGradient)"
//             />
//           </AreaChart>
//         </ResponsiveContainer>
//       </div> */}
//     </div>
//   );
// };

// const getIcon = (type, color) => {
//   const style = { fontSize: 20, color };

//   switch (type) {
//     case "records":
//       return <DatabaseOutlined style={style} />;
//     case "components":
//       return <AppstoreOutlined style={style} />;
//     case "machines":
//       return <ToolOutlined style={style} />;
//     case "designers":
//       return <UserOutlined style={style} />;
//     case "draftsman":
//       return <FileTextOutlined style={style} />;
//     default:
//       return null;
//   }
// };

// export default function BarcodeTracePage() {
//   const screens = useBreakpoint();
//   const isMobile = !screens.md;
//   const navigate = useNavigate();
//   const [data, setData] = useState([]);
//   const [originalData, setOriginalData] = useState([]);
//   const [editedRows, setEditedRows] = useState({});
//   const gridRef = useRef();
//   const [columnDefs, setColumnDefs] = useState([]);
//   const [columnDef, setColumnDef] = useState([]);

//   const [selectedRow, setSelectedRow] = useState(null);
//   const [rowCount, setRowCount] = useState(0);
//   const [selected, setSelected] = useState(null);
//   const [searchText, setSearchText] = useState("");
//   const location = useLocation();

//   const viewsName = location.state?.viewsName;
//   const projectDetails = location.state?.projectDetails;

//   const username = sessionStorage.getItem("username")?.trim();
//   const isAdmin = username == "Admin";

//   const [windowHeight, setWindowHeight] = useState(window.innerHeight);
//   console.log(windowHeight)
//   useEffect(() => {
//     const handleResize = () => {
//       setWindowHeight(window.innerHeight);
//     };

//     window.addEventListener("resize", handleResize);

//     return () => {
//       window.removeEventListener("resize", handleResize);
//     };
//   }, []);

//   const getFilterType = (key) => {
//     const lowerKey = key.toLowerCase();

//     if (
//       lowerKey.includes("id") ||
//       lowerKey.includes("qty") ||
//       lowerKey.includes("quantity")
//     ) {
//       return "agNumberColumnFilter";
//     }

//     if (
//       lowerKey.includes("date") ||
//       lowerKey.includes("time")
//     ) {
//       return "agDateColumnFilter";
//     }

//     return "agTextColumnFilter";
//   };

//   const fetchFixtureData = async (data) => {
//     try {
//       const res = await getFixtureData();
//       console.log(res.data?.data)
//       setData(res.data?.data);
//       if (res.data?.data.length > 0) {
//         const requiredKeys = [
//           "date",
//           "segment",
//           "customer",
//           "component_name",
//           "project_co_ordinator",
//           "production_team",
//           "location",
//           "fixture_type",
//           "opn_number",
//           "machine",
//           "qty",
//           "designer",
//           "draftsman",
//           "status",
//           "fixture_number",
//           "fixture_model"
//           , "remark"
//         ];

//         const dynamicCols = requiredKeys.map((key) => ({
//           field: key,
//           sortable: true,
//           filter: getFilterType(key),
//           floatingFilter: true,
//           resizable: true,

//           valueFormatter: (params) => {
//             if (
//               key.toLowerCase().includes("date") ||
//               key.toLowerCase().includes("time")
//             ) {
//               return params.value
//                 ? new Date(params.value).toLocaleString()
//                 : "";
//             }

//             return params.value;
//           },
//         }));

//         setColumnDefs(dynamicCols);
//       }
//     } catch (err) {
//       message.error("Failed to fetch data");
//     }
//   };
//   useEffect(() => {
//     // if (isAdmin) {
//     fetchFixtureData();
//     // }
//   }, [])
//   const onGridReady = (params) => {
//     setRowCount(params.api.getDisplayedRowCount());
//   };

//   const onFilterChanged = (params) => {
//     setRowCount(params.api.getDisplayedRowCount());
//   };

//   const dashboardStats = {
//     totalRecords: data.length,
//     totalComponents: [...new Set(data.map(x => x.component_name))].length,
//     totalMachines: [...new Set(data.map(x => x.machine))].length,
//     totalDesigners: [...new Set(data.map(x => x.designer))].length,
//     totalDraftsman: [...new Set(data.map(x => x.draftsman))].length,
//   };



//   const totalRecordTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date) return acc;

//       const date = new Date(row.date).toLocaleDateString();
//       acc[date] = (acc[date] || 0) + 1;

//       return acc;
//     }, {})
//   ).map(([date, count]) => ({
//     date,
//     value: count,
//   }));

//   const machineTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.machine) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.machine);

//       return acc;
//     }, {})
//   ).map(([date, machines]) => ({
//     date,
//     value: machines.size,
//   }));

//   const componentTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.component_name) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.component_name);

//       return acc;
//     }, {})
//   ).map(([date, components]) => ({
//     date,
//     value: components.size,
//   }));

//   const designerTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.designer) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.designer);

//       return acc;
//     }, {})
//   )
//     .map(([date, designer]) => ({
//       date,
//       value: designer.size,
//     }))
//     .sort((a, b) => new Date(a.date) - new Date(b.date));

//   const draftsmanTrend = Object.entries(
//     data.reduce((acc, row) => {
//       if (!row.date || !row.draftsman) return acc;

//       const date = new Date(row.date).toLocaleDateString();

//       if (!acc[date]) {
//         acc[date] = new Set();
//       }

//       acc[date].add(row.draftsman);

//       return acc;
//     }, {})
//   )
//     .map(([date, draftsmen]) => ({
//       date,
//       value: draftsmen.size,
//     }))
//     .sort((a, b) => new Date(a.date) - new Date(b.date));

//   const groupCount = (key) => {
//     return data.reduce((acc, row) => {
//       const value = row[key] || "Unknown";
//       acc[value] = (acc[value] || 0) + 1;
//       return acc;
//     }, {});
//   };
//   const COLORS = ["#3B82F6", "#22C55E", "#F59E0B", "#A855F7", "#EF4444"];
//   const segmentData = Object.entries(
//     data.reduce((acc, row) => {
//       const key = row.segment || "Unknown";
//       acc[key] = (acc[key] || 0) + 1;
//       return acc;
//     }, {})
//   ).map(([name, value]) => ({
//     name,
//     value,
//   }));

//   const locationData = Object.entries(groupCount("location"))
//     .map(([name, value]) => ({ name, value }))
//     .sort((a, b) => b.value - a.value);

//   return (
//     <>
//       {/* TOP STATS */}
//       {isAdmin ?
//         <div style={{ padding: 10 }}>
//           <div style={{ display: 'flex', gap: 20, width: '100%' }}>
//             <div
//               style={{
//                 display: "flex",
//                 gap: 20,
//                 marginBottom: 30,
//               }}
//             >
//               <StatCard
//                 title="Total Records"
//                 value={dashboardStats.totalRecords}
//                 color="#3B82F6"
//                 trendData={totalRecordTrend}
//                 icon="records"
//               />

//               <StatCard
//                 title="Total Components"
//                 value={dashboardStats.totalComponents}
//                 color="#22C55E"
//                 trendData={componentTrend}
//                 icon="components"
//               />

//               <StatCard
//                 title="Total Machines"
//                 value={dashboardStats.totalMachines}
//                 color="#A855F7"
//                 trendData={machineTrend}
//                 icon="machines"
//               />

//               <StatCard
//                 title="Total Designers"
//                 value={dashboardStats.totalDesigners}
//                 color="#F59E0B"
//                 trendData={designerTrend}
//                 icon="designers"
//               />

//               <StatCard
//                 title="Total Draftsman"
//                 value={dashboardStats.totalDraftsman}
//                 color="#06B6D4"
//                 trendData={draftsmanTrend}
//                 icon="draftsman"
//               />
//             </div>

//             {/* Separate Clickable Enquiry Card */}
//             <div
//               onClick={() => navigate("/enquiry")} // or your function
//               style={{
//                 cursor: "pointer",
//                 height: '10%'
//               }}
//             >
//               <StatCard
//                 title="Enquiry"
//                 value=""
//                 color="#EF4444"
//                 trendData={[]}
//                 icon="records"
//               />
//             </div>
//           </div>
//           <div
//             style={{
//               display: "flex",
//               justifyContent: "space-between",
//               alignItems: "center",
//               gap: 16,
//               marginBottom: 16,
//               marginTop: 10,
//               flexWrap: "wrap",
//             }}
//           >
//             <div
//               style={{
//                 flex: "1 1 300px",
//                 minWidth: 250,
//               }}
//             >
//               <Input.Search
//                 size="large"
//                 placeholder="Search all columns..."
//                 allowClear
//                 value={searchText}
//                 onChange={(e) => {
//                   const value = e.target.value;
//                   setSearchText(value);

//                   gridRef.current?.api?.setGridOption(
//                     "quickFilterText",
//                     value
//                   );
//                 }}
//               />
//             </div>

//             <Button
//               type="primary"
//               size="large"
//               icon={<PlusOutlined />}
//               onClick={() => navigate("/add1")}
//               style={{
//                 background: "linear-gradient(135deg,#01275c,#0d6efd)",
//                 border: "none",
//                 borderRadius: 10,
//                 fontWeight: 600,
//                 whiteSpace: "nowrap",
//               }}
//             >
//               New Fixture
//             </Button>
//           </div>



//           <div
//             style={{
//               display: "flex",
//               flexDirection: "column",
//               overflow: "hidden",
//             }}
//           >



//             <div
//               style={{
//                 width: "100%",
//                 display: "flex",
//                 flexWrap: "wrap",
//                 gap: 20,
//                 alignItems: "flex-start",
//               }}
//             >
//               {/* LEFT PANEL */}


//               {/* RIGHT PANEL */}
//               <div
//                 style={{
//                   flex: "2 1 700px",
//                   minWidth: 320,
//                 }}
//               >
//                 <div
//                   className="ag-theme-alpine custom-grid"
//                   style={{
//                     width: "100%",
//                     borderRadius: 16,
//                     overflow: "hidden",
//                     height: `${windowHeight - 280}px`,
//                   }}
//                 >
//                   <AgGridReact
//                     ref={gridRef}
//                     rowData={data}
//                     columnDefs={columnDefs}
//                     // defaultColDef={defaultColDef}
//                     rowSelection="single"
//                     animateRows={true}

//                     onGridReady={onGridReady}
//                     onFilterChanged={onFilterChanged}
//                     onRowClicked={(params) => {
//                       params.node.setSelected(true);
//                       setSelectedRow(params.data);
//                     }}
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//         : (
//           <Design />
//         )}

//     </>
//   );
// }
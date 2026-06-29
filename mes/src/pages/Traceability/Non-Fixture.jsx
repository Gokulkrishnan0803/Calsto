import React, { useEffect, useState, useRef } from "react";
import { Button, message, Flex, Grid,Input } from "antd";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Alarm, Project, Views } from "../../../../container/src/service/api";
import LotScreen from "./LotScreen";
import ProjectDetails from "./ProjectDet";
import Navbar from "./Navbar";
import { useLocation } from "react-router-dom";

const { useBreakpoint } = Grid;

ModuleRegistry.registerModules([
  AllCommunityModule
]);

export default function NonFixture() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [editedRows, setEditedRows] = useState({});
  const gridRef = useRef();
  const [columnDefs, setColumnDefs] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [rowCount, setRowCount] = useState(0);
  const [selected, setSelected] = useState(null);

  const location = useLocation();

  const viewsName = location.state?.viewsName;
  const projectDetails = location.state?.projectDetails;
  console.log(projectDetails)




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

  const fetchData = async () => {
    try {
      if (projectDetails) {
        let payload = {};

        if (projectDetails > 0 && selected != null) {

          payload = {
            part: selected?.BOM.toString() || "",
            view: "",
          };
        } else {
          payload = {
            part: "",
            view: viewsName,
          };
        }

        const res = await Project(payload);
        const rowData = res?.data?.data || [];

        setData(rowData);
        setOriginalData(JSON.parse(JSON.stringify(rowData)));

        if (rowData.length > 0) {
          const requiredKeys = [
            "BOM_Name",
            "Part_Number",
            "Description",
            "Length",
            "Width",
            "Thickness",
            "Unit_Weight",
            "Total_Weight",
            "Colour",
            "Quantity",
            "Complete",
            "Pending",
            "Status",
            "JobCardNo",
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
      }
    } catch (err) {
      message.error("Failed to fetch data");
    }
  };

  useEffect(() => {
    if (location) {
      fetchData();
      console.log("LOCATION CHANGED");
      console.log(location);
    }
  }, [selected, viewsName, projectDetails, location]);
  useEffect(() => {
    setSelected(null);
    setSelectedRow(null);
  }, [location]);


  const onGridReady = (params) => {
    setRowCount(params.api.getDisplayedRowCount());
  };

  const onFilterChanged = (params) => {
    setRowCount(params.api.getDisplayedRowCount());
  };

  return (
    <>
      {/* <Navbar /> */}

      <div
        style={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        {/* LEFT SIDE */}
        {projectDetails > 0 && (
          <div
            style={{
              width: isMobile ? "100%" : "25%",
              height: isMobile ? "250px" : "100%",
              overflow: "auto",
              borderRight: isMobile ? "none" : "1px solid #ddd",
              borderBottom: isMobile ? "1px solid #ddd" : "none",
            }}
          >
            <ProjectDetails
              onRowSelect={setSelected}
              viewsName={viewsName}
              location={location}
            />
          </div>
        )}

        {/* RIGHT SIDE */}
        <div
          style={{
            width:
              projectDetails > 0
                ? isMobile
                  ? "100%"
                  : "75%"
                : "100%",
            display: "flex",
            flexDirection: "column",
            flex: 1,
            overflow: "hidden",
          }}
        >
          {/* HEADER */}
          {/* <div
            style={{
              padding: "6px",
              borderBottom: "1px solid #ccc",
              fontWeight: "bold",
              background: "#fff",
            }}
          >
            Project No: CSS-404
          </div> */}

          {/* BODY */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* TOP GRID */}
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'center' }}>
              {/* <div style={{ background: "#fff", width: '100%' }}>
                <Input.Search
                  placeholder="Search all columns..."
                  allowClear
                  value={searchText}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchText(value);

                    if (gridRef.current) {
                      gridRef.current.api.setGridOption(
                        "quickFilterText",
                        value
                      );
                    }
                  }}
                  style={{
                    width: isMobile ? "100%" : "100%",
                    marginBottom: 10,
                  }}
                />

              </div> */}

              {/* <div>
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/add1')}
                  style={{
                    // fontSize: "2.8vh",
                    backgroundColor: 'grey',
                    transition: "all 0.3s ease",
                    borderRadius: "8px",
                    color: 'white'
                  }}
                >
                  New
                </Button>
              </div> */}
            </div>
            <AgGridReact
              columnDefs={columnDefs}
              rowData={data}
              defaultColDef={{
                sortable: true,
                filter: true,
                floatingFilter: true,
                suppressHeaderMenuButton: false,
                suppressHeaderContextMenu: true,
              }}
            />

            {/* BOTTOM */}
            <div
              style={{
                borderTop: "1px solid #ccc",
                overflow: "auto",
                height: isMobile ? "45%" : "50%",
                background: "#fff",
              }}
            >
              <LotScreen
                selectedRow={selectedRow}
                refreshData={fetchData}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}






  // <>
  //     <div
  //       style={{
  //         display: "grid",
  //         gridTemplateColumns: "repeat(5,1fr)",
  //         gap: 20,
  //         marginBottom: 20
  //       }}
  //     >
  //       <StatCard
  //         title="Total Records"
  //         value={dashboardStats.totalRecords}
  //         color="#3B82F6"
  //         trendData={totalRecordTrend}
  //         icon="records"
  //       />

  //       <StatCard
  //         title="Total Components"
  //         value={dashboardStats.totalComponents}
  //         color="#22C55E"
  //         trendData={componentTrend}
  //         icon="components"
  //       />

  //       <StatCard
  //         title="Total Machines"
  //         value={dashboardStats.totalMachines}
  //         color="#A855F7"
  //         trendData={machineTrend}
  //         icon="machines"
  //       />

  //       <StatCard
  //         title="Total Designers"
  //         value={dashboardStats.totalDesigners}
  //         color="#F59E0B"
  //         trendData={designerTrend}
  //         icon="designers"
  //       />

  //       <StatCard
  //         title="Total Draftsman"
  //         value={dashboardStats.totalDraftsman}
  //         color="#06B6D4"
  //         trendData={draftsmanTrend}
  //         icon="draftsman"
  //       />
  //     </div>
  //     <div
  //       style={{
  //         display: "flex",
  //         flexDirection: isMobile ? "column" : "row",
  //         height: "100vh",
  //         overflow: "hidden",
  //       }}
  //     >


  //       {projectDetails > 0 && (
  //         <div
  //           style={{
  //             width: isMobile ? "100%" : "25%",
  //             height: isMobile ? "250px" : "100%",
  //             overflow: "auto",
  //             borderRight: isMobile ? "none" : "1px solid #ddd",
  //             borderBottom: isMobile ? "1px solid #ddd" : "none",
  //           }}
  //         >
  //           <ProjectDetails
  //             onRowSelect={setSelected}
  //             viewsName={viewsName}
  //             location={location}
  //           />
  //         </div>
  //       )}



  //       <div
  //         style={{
  //           width:
  //             projectDetails > 0
  //               ? isMobile
  //                 ? "100%"
  //                 : "75%"
  //               : "100%",
  //           display: "flex",
  //           flexDirection: "column",
  //           flex: 1,
  //           overflow: "hidden",
  //         }}
  //       >
  //         {/* HEADER */}
  //         {/* <div
  //           style={{
  //             padding: "6px",
  //             borderBottom: "1px solid #ccc",
  //             fontWeight: "bold",
  //             background: "#fff",
  //           }}
  //         >
  //           Project No: CSS-404
  //         </div> */}

  //         {/* BODY */}
  //         <div
  //         className="ag-theme-alpine"
  //           style={{
  //             flex: 1,
  //             display: "flex",
  //             flexDirection: "column",
  //             overflow: "hidden",
  //           }}
  //         >
  //           {/* TOP GRID */}
  //           <div style={{ display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'center' }}>
  //             <div style={{ background: "#fff", width: '100%' }}>
  //               <Input.Search
  //                 placeholder="Search all columns..."
  //                 allowClear
  //                 value={searchText}
  //                 onChange={(e) => {
  //                   const value = e.target.value;
  //                   setSearchText(value);

  //                   if (gridRef.current) {
  //                     gridRef.current.api.setGridOption(
  //                       "quickFilterText",
  //                       value
  //                     );
  //                   }
  //                 }}
  //                 style={{
  //                   width: isMobile ? "100%" : "100%",
  //                   marginBottom: 10,
  //                 }}
  //               />

  //             </div>

  //             <div>
  //               <Button
  //                 type="text"
  //                 icon={<PlusOutlined />}
  //                 onClick={() => navigate('/add1')}
  //                 style={{
  //                   // fontSize: "2.8vh",
  //                   backgroundColor: 'grey',
  //                   transition: "all 0.3s ease",
  //                   borderRadius: "8px",
  //                   color: 'white'
  //                 }}
  //               >
  //                 New
  //               </Button>
  //             </div>
  //           </div>
  //           <AgGridReact
  //             columnDefs={columnDefs}
  //             rowData={data}
  //             defaultColDef={{
  //               sortable: true,
  //               filter: true,
  //               floatingFilter: true,
  //               suppressHeaderMenuButton: false,
  //               suppressHeaderContextMenu: true,
  //             }}
  //           />

  //           {/* BOTTOM */}
  //           <div
  //             style={{
  //               borderTop: "1px solid #ccc",
  //               overflow: "auto",
  //               height: isMobile ? "45%" : "50%",
  //               background: "#fff",
  //             }}
  //           >
  //             <LotScreen
  //               selectedRow={selectedRow}
  //               refreshData={fetchFixtureData}
  //             />
  //           </div>
  //         </div>
  //       </div>

  //     </div>
  //   </>
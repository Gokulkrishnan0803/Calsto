import React, { useEffect, useState, useRef } from "react";
import { Button, message } from "antd";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Alarm, Project } from "../../../../container/src/service/api";

ModuleRegistry.registerModules([
  AllCommunityModule,

]);

export default function ProjectDetails({ onRowSelect, viewsName,location }) {
  const [data, setData] = useState([]);
  const gridRef = useRef();
  const [columnDefs, setColumnDefs] = useState([]);

  useEffect(() => {
    if(location){
    fetchData();
    }
  }, [location]);

  const fetchData = async () => {
    try {
      if (viewsName) {
        const res = await Alarm({ view: viewsName });
        const rowData = res?.data?.data || [];

        setData(rowData);

        if (rowData.length > 0) {
          const cols = [
            { field: "BOM", headerName: "BOM" },
            { field: "Customer_Name", headerName: "Customer Name" },
            {
              field: "Job_status",
              headerName: "Job Status",
              cellClass: (params) => {
                if (params.value?.includes("Pending")) return "status-red";
                if (params.value === "Closed") return "status-green";
                if (params.value === "No Job") return "status-gray";
                return "";
              },
            },
          ];

          setColumnDefs(cols);
        }
      }
    } catch (err) {
      message.error("Failed to fetch data");
    }
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>

      {/* HEADER */}
      <div style={{
        padding: "5px 10px",
        borderBottom: "1px solid #ccc",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontWeight: "bold"
      }}>
        <span>Project Details</span>
        <Button size="small" onClick={fetchData}>Refresh</Button>
      </div>

      {/* GRID */}
      <div
        className="ag-theme-alpine"
        style={{
          width: "100%",
          height:"100%"
        }}
      >
        <AgGridReact
          ref={gridRef}
          rowData={data}
          columnDefs={columnDefs}
          // domLayout="autoHeight"
          defaultColDef={{
            flex: 1,
            filter: true,
            sortable: true,
          }}
          rowNumbers={true}
          rowSelection="single"
          onRowClicked={(params) => {
            params.node.setSelected(true);
            onRowSelect && onRowSelect(params.data);
          }}
        />
      </div>
    </div>
  );
}
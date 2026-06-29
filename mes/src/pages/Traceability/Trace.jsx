import React, { useEffect, useState, useRef } from "react";
import { Button, message, Flex } from "antd";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Alarm, Project, Views } from "../../../../container/src/service/api";
import LotScreen from "./LotScreen";
import ProjectDetails from "./ProjectDet";
import Navbar from "./Navbar";

ModuleRegistry.registerModules([
  AllCommunityModule
]);

export default function TracePage() {
  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [editedRows, setEditedRows] = useState({});
  const gridRef = useRef();
  const [columnDefs, setColumnDefs] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [rowCount, setRowCount] = useState(0);
  const [selected, setSelected] = useState(null);
  console.log(selected)

  useEffect(() => {

    fetchData();

  }, []);

  const getFilterType = (key) => {
    if (key.toLowerCase().includes("id") || key.toLowerCase().includes("qty")) {
      return { filter: "agNumberColumnFilter" };
    }

    if (key.toLowerCase().includes("date") || key.toLowerCase().includes("time")) {
      return { filter: "agDateColumnFilter" };
    }

    return { filter: "agTextColumnFilter" };
  };

  const fetchData = async () => {
    try {

      const res = await Project();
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
          "Status"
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

  const onGridReady = (params) => {
    setRowCount(params.api.getDisplayedRowCount());
  };

  const onFilterChanged = (params) => {
    setRowCount(params.api.getDisplayedRowCount());
  };

  return (
    <>
      {/* <Navbar /> */}
      <div style={{ height: "100vh", display: "flex" }}>

        {/* LEFT SIDE */}
        {/* <div style={{ width: "25%", overflow: "hidden" }}>
        <ProjectDetails onRowSelect={setSelected} />
      </div> */}

        {/* RIGHT SIDE */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", padding: 1 }}>
          <div style={{
            padding: "5px 10px",
            borderBottom: "1px solid #ccc",
            display: "flex",
            alignItems: "center",
            fontWeight: "bold"
          }}>
            <span>Project No: CSS-404</span>

          </div>
          {/* TOP GRID */}
          <div className="ag-theme-alpine" style={{ flex: 1 }}>
            <AgGridReact
              ref={gridRef}
              rowData={data}
              columnDefs={columnDefs}
              defaultColDef={{
                flex: 1,
                filter: true,
                sortable: true,
              }}
              rowSelection="single"
              rowNumbers={true}
              onRowClicked={(params) => {
                params.node.setSelected(true);
                setSelectedRow(params.data);
              }}
              onGridReady={onGridReady}
              onFilterChanged={onFilterChanged}
            />
          </div>
          {/* <div style={{ marginBottom: 10 }}>
          Total: {rowCount}
        </div> */}
          {/* BOTTOM LOT SCREEN */}
          <div style={{ borderTop: "1px solid #ccc", padding: 5 }}>
            <LotScreen
              selectedRow={selectedRow}
              refreshData={fetchData}
            />
          </div>

        </div>
      </div>
    </>
  );
}
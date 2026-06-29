import React from "react";

export default function WorkInProgressTag() {
  const data = [
    ["Customer", "WELSPUN INDIA_ARK-01-3081- -"],
    ["BOM No.", "CSS-206- FOC-001"],
    ["Part No.", "ARK-01-3081-SA-04-A"],
    ["Description", "BRACKET N BEAM ASSY - 80 X 1.8 - L1339"],
    ["Lot Qty", "5"],
    ["Batch No.", "WID2604003662_JC20_L001"],
    ["Date", "2026-04-23 | Shift C"],
    ["Process", "COATING"],
    ["Move to", "PACKING"],
    ["Finish", "RAL 2004"],
    ["Remarks", ""],
    ["Inspected By", "p4powdercoat1"],
  ];

  return (
    <div className="tag-wrapper">
      <div className="tag-card">

        <div className="tag-header">
          WORK IN PROGRESS - TAG
        </div>

        <div className="tag-company">
          CRAFTSMAN AUTOMATION LIMITED
        </div>

        <div className="tag-body">

          <div className="tag-side">
            <span className="tag-vertical">ACCEPTED</span>
          </div>

          <div className="tag-table">
            {data.map(([label, value], i) => (
              <div key={i} className="tag-row">
                <div className="tag-label">{label}:</div>
                <div className="tag-value">{value}</div>
              </div>
            ))}

            <div className="tag-qr-barcode">
              <div className="tag-qr">QR</div>
              <div className="tag-barcode">BARCODE</div>
            </div>

            <div className="tag-footer">
              <div className="tag-hold">HOLD</div>
              <div className="tag-rework">REWORK/REJ</div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}









// .Pallet_form_item {
//     width: 33vh;
//     margin-bottom: 8px !important; 
// }

// .ant-table-thead > tr > th,
// .ant-table-tbody > tr > td {
//   white-space: wrap;       /* keep in one line */
//   width: auto !important;    /* allow expand */
//   min-width: 150px !important;          /* your default width */
//   max-width: 450px !important;          /* your default width */

// }

// /* override fixed right column */
// .ant-table-thead > tr > th.ant-table-cell-fix-right,
// .ant-table-tbody > tr > td.ant-table-cell-fix-right {
//   min-width: 0px !important;  /* or whatever you need */
// }

// .ant-table-body {
//   height: 65vh !important;     /* default height */
//   overflow-y: scroll !important; /* scroll if overflow */
// }
// .ant-pagination {
//    margin: 1 0 0 0 !important; 
//    height: 0 !important;
// }

// /* For medium devices (e.g., max-width: 768px) */
// @media (max-width: 768px) {
//   .ant-table-body {
//     height: 55vh !important; /* reduced height for smaller screens */
//   }
// }



// /* data entry table */
 
//  .stripped-table-wrapper {
//   width: 100%;
//   overflow-x: auto;   /* enables horizontal scroll */
// }

// .stripped-custom-table {
//   width: max-content;     /* table grows based on content */
//   min-width: 100%;        /* always at least full container width */
//   border-collapse: collapse;
//   border: 1px solid #f0f0f0;
//   font-size: 14px;
//   table-layout: auto;     /* allows natural content width */
// }

// /* header */
// .stripped-custom-table th {
//   font-weight: 600;
//   text-align: left;
//   border: 1px solid #f0f0f0;
//   padding: 5px 9px;
//   white-space: nowrap;    /* prevents header text wrapping */
// }

// /* body cells */
// .stripped-custom-table td {
//   border: 1px solid #f0f0f0;
//   padding: 5px 9px;
//   vertical-align: middle;
//   white-space: nowrap;    /* keeps cell content in one line */
// }

// /* striped rows */
// .stripped-custom-table tbody tr:nth-child(odd) {
//   background: #fafafa;
// }




// /* ------------------- custom MES table start ---------------------*/
// /* HEADER COLOR */
// .custom-table .ant-table-thead > tr > th {
//   background: #2c5ea9;      /* HEADER BLUE */
//   color: white;
//   font-weight: 600;
//   border-right: 1px solid #ffffff;
//   text-align: center;
//   font-size: 13px;
// }

// .custom-table .ant-table-thead > tr > th:hover{
//   background: #2c5ea9 !important;
  
// }

// /* while sort applied, then column background behavior  */
// .custom-table .ant-table-thead > tr > th.ant-table-column-sort{
//   background: #2c5ea9 !important;
//   opacity: 0.7;

// }

// /* BORDER COLOR */
// .custom-table .ant-table-tbody > tr > td {
//   border-color: #d1d1d1 !important;
  
// }

// /* ROW HOVER */
// .custom-table .ant-table-tbody > tr:hover > td {
//   background: #f0f6ff !important; 
// }

// /* TABLE OUTER BORDER */
// .custom-table .ant-table {
//   border: 1px solid #b3b3b3;
// }

// /* Sort icon color */
// .custom-table .ant-table-column-sorters .ant-table-column-sorter {
//   color: #ffffff !important;
// }

// /* Filter icon color (funnel icon) */
// .custom-table .ant-table-filter-trigger {
//   color: #ffffff !important;
// }

// /* Also affects hovered & active state */
// .custom-table .ant-table-filter-trigger:hover,
// .custom-table .ant-table-filter-trigger.active,
// .custom-table .ant-table-column-sorters:hover .ant-table-column-sorter,
// .custom-table .ant-table-column-sorter-up:hover,
// .custom-table .ant-table-column-sorter-down:hover,
// .custom-table .ant-table-column-sorter-up.active,
// .custom-table .ant-table-column-sorter-down.active,
// .custom-table .anticon-search:hover,
// .custom-table .ant-table-filter-open .anticon-search,
// .custom-table .ant-table-filter-trigger.active .anticon-search
// {
//   color: orange !important;
// }


// .custom-table .ant-table-cell-scrollbar {
//     display: none !important;
// }

// .camera-card:hover{
//   transform: translateY(-3px);
//   box-shadow: 0 10px 20px rgba(0, 0, 0, 0.18);
// }


// /* Traceability detials style */
// .left-column {
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   margin-top: 10px;
// }

// .row-space {
//   height: 45px; /* same height as operation row */
// }

// .icon-row {
//   height: 40px; /* must match data-row height */
//   display: flex;
//   align-items: center;
//   justify-content: center;
// }

// .icon-row img {
//   width: 24px;
//   height: 24px;
// }

// /* RIGHT SCROLL SECTION */
// .scroll-section {
//   display: flex;
//   flex-wrap: wrap;
//   gap: 25px;
//   padding: 10px;
//   flex: 1;
// }

// .machine-column {
//   min-width: 160px;
//   width: 200px;
//   flex-shrink: 0;
//   text-align:center;
//   padding: 10px;
// }

// .machine-column.ok{
//   border-radius: 20px;
//   box-shadow: 0 2px 10px rgba(111, 207, 151, 0.4);
// }
// .machine-column.fail{
//   border-radius: 20px;
//   box-shadow: 0 2px 10px rgba(235, 87, 87, 0.4);
// }

// .operation-row {
//   height: 45px;
//   display: flex;
// }

// .operation-btn {
//   border: 2px solid orange;
//   width: 200px;
//   background: white;
//   padding: 3px 5px;
//   border-radius: 8px;
//   font-weight: 600;
//   text-wrap:inherit;
// }


// .data-row {
//   height: 40px;
//   display: flex;
//   align-items: center;
//   justify-content:left;
//   gap:10px
// }

// .status {
//   padding: 6px 16px;
//   border-radius: 20px;
//   color: white;
// }

// .status.ok {
//   border:1px solid #6fcf97;
// }

// .status.fail {
//   border:1px solid #eb5757;
// }

// .dashboard-wrapper{
//   display: flex;
// }

// .popup-overlay {
//   position: fixed; 
//   top: 0;
//   left: 0;
//   width: 100%;
//   height: 100%;
//   background: rgba(0, 0, 0, 0.7); 
//   display: flex;
//   justify-content: center;
//   align-items: center;
//   z-index: 1000; 
// }

// .popup-content {
//   background: white;
//   padding: 20px;
//   border-radius: 8px;
//   max-width: 500px;
//   height: 80%;
//   z-index: 1001;
// }

// .popup-close-btn {
//   margin-top: 10px;
// }

// .ag-theme-alpine .ag-set-filter-item {
//   display: flex;
//   align-items: center;
//   gap: 8px;
//   padding: 4px 8px;
// }

// .ag-theme-alpine .ag-mini-filter input {
//   width: 100%;
//   border-radius: 4px;
//    padding-left: 26px !important; /* for search icon */
//    padding: 2px;
//   border: 1px solid #d1d5db !important;
// }


// .ag-theme-alpine .ag-set-filter-list {
//   max-height: 220px;
//   overflow-y: auto;
  
// }

// .ag-theme-alpine .ag-ltr input{
//   padding-left: 26px !important;
// }

// .ag-theme-alpine .ag-filter-apply-panel {
//   display: flex;
//   justify-content: flex-end;
//   gap: 8px;
//   margin-top: 10px;
// }

// .ag-theme-alpine .ag-filter-apply-panel button {
//   padding: 4px 12px;
//   border-radius: 4px;
// }

// .ag-theme-alpine .ag-header-cell {
//   border-right: 1px solid #d9d9d9;
// }

// .ag-theme-alpine .ag-header {
// background-color: #b3b3b3;
// }

// .ag-theme-alpine .ag-cell {
//    border-right: 1px solid #d9d9d9 !important;
// }






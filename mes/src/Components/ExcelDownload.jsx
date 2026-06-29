// import { message } from "antd";
// import * as XLSX from "sheetjs-style";
// import { saveAs } from "file-saver";

// export default function ExcelDownload(Data = [], filename = 'data.xlsx') {
//   if (!Data || Data.length === 0) {
//     message.error("No data to download");
//     return;
//   }

//   const worksheet = XLSX.utils.json_to_sheet(Data);
//   const workbook = XLSX.utils.book_new();
//   XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
//   const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
//   const blobData = new Blob([excelBuffer], { type: "application/octet-stream" });
//   saveAs(blobData, filename);
// }


import { message } from "antd";
import * as XLSX from "sheetjs-style";
import { saveAs } from "file-saver";

export default function ExcelDownload(Data = [], filename = "data.xlsx") {

  // if (!Data || Data.length === 0) {
  //   return message.error("No data to download");
  // }

  // Convert JSON → Sheet
  const worksheet = XLSX.utils.json_to_sheet(Data);

  /* ------------------------------------------------------
     1. AUTO COLUMN WIDTH
  ------------------------------------------------------ */
  const objectMaxLength = [];

  Data.forEach((row) => {
    Object.keys(row).forEach((key, colIdx) => {
      const cellValue = row[key] ? row[key].toString() : "";
      objectMaxLength[colIdx] = Math.max(
        objectMaxLength[colIdx] || 10,
        cellValue.length + 5
      );
    });
  });

  worksheet["!cols"] = objectMaxLength.map((w) => ({ width: w }));

  /* ------------------------------------------------------
     2. HEADER STYLING (Freeze top row + Make bold)
  ------------------------------------------------------ */
  const headerKeys = Object.keys(Data[0] || {});

  headerKeys.forEach((key, colIndex) => {
    const excelCol = XLSX.utils.encode_cell({ r: 0, c: colIndex });

    if (!worksheet[excelCol]) return;

    worksheet[excelCol].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "2C5EA9" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
  });

  // Freeze header row
  worksheet["!freeze"] = { xSplit: 0, ySplit: 1 };

  /* ------------------------------------------------------
     3. CREATE WORKBOOK AND SAVE
  ------------------------------------------------------ */
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  saveAs(
    new Blob([excelBuffer], {
      type: "application/octet-stream",
    }),
    filename
  );

  // message.success("Excel downloaded");
}

import React, { useRef, useEffect, useState, useMemo } from "react";
import { Card, Input, Button, Typography, Row, Col, Space, message, Form, InputNumber, Grid } from "antd"; import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import WorkInProgressTag from "./WorkingPdf";
import {
  LotUpdate,
  LotViews,
  ProjectUpdate,
} from "../../../../container/src/service/api";

const { Text } = Typography;

const LotScreen = ({ selectedRow, refreshData }) => {
  const [lotInput, setLotInput] = useState("");
  const [requiredQty, setRequiredQty] = useState("");
  const [rowData, setRowData] = useState([]);
  const [editedRows, setEditedRows] = useState({});
  const pdfRef = useRef();
  const [formData, setFormData] = useState({
    LotID: "",
    Qnty: "",
    Date: "",
    User: "",
    MovedTo: "",
  });
  const [form] = Form.useForm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const handleSave = async (data, rowIndex) => {
    try {
      console.log("Saved Data:", data);

      const res = await LotUpdate({
        id: data.Id,
        qty: data.Qnty,
      });

      // Show API success message only
      if (res?.data.message) {
        message.success(res?.data?.data.message);
        // message.success("Saved Successfully");
      }

      // Disable buttons again
      setEditedRows((prev) => ({
        ...prev,
        [rowIndex]: false,
      }));

    } catch (err) {
      console.log(err);

      message.error(
        err?.response?.data?.message || "Save failed"
      );
    }
  };


  const handleCancel = (rowIndex) => {
    message.warning("Changes Cancelled");

    // Disable buttons again
    setEditedRows((prev) => ({
      ...prev,
      [rowIndex]: false,
    }));

    // Optional:
    // Reload original data from API
    Lotdetails();
  };

  const handleEdit = (data) => {
    console.log("Edit Row:", data);

    // set values in popup/form
    setFormData({
      id: data.Id,
      LotID: data.LotID,
      Qnty: data.Qnty,
      Date: data.Date,
      User: data.User,
      MovedTo: data.MovedTo,
    });

    form.setFieldsValue({
      tabName: data?.LotID,
    });

    form.setFieldsValue({
      qty: data?.Qnty,
    });
    form.setFieldsValue({
      user: data?.User,
    });
    form.setFieldsValue({
      moved: data?.MovedTo,
    });

    setIsModalOpen(true);
  };

  const columnDefs = useMemo(
    () => [
      { field: "LotID", editable: false },
      { field: "Qnty", editable: true },
      { field: "Date", editable: false },
      { field: "User", editable: false },
      { field: "MovedTo", editable: false },

      {
        headerName: "Action",
        field: "action",
        editable: false,
        cellRenderer: (params) => {
          return (
            <Button
              type="primary"
              size="small"
              onClick={() => handleEdit(params.data)}
            >
              Edit
            </Button>
          );
        },
      },
    ],
    []
  );

  const onFinish = async (values) => {
    try {

      console.log("Submitting:", values);

      const res = await LotUpdate({
        id: formData.id,
        qty: values.qty,
      });

      // Show API success message
      if (res?.data?.message) {
        message.success(res.data.message);
        setIsModalOpen(false)
        Lotdetails();
      }

    } catch (error) {
      console.log(error);

      message.error(
        error?.response?.data?.message ||
        "Insert failed"
      );
    }
  };


  const handleDownload = async () => {
    const element = pdfRef.current;

    const canvas = await html2canvas(element, {
      scale: 2,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    pdf.save("lot-details.pdf");
  };

  // =========================
  // UPDATE PROJECT
  // =========================
  const fetchData = async (qty, partNo) => {
    try {
      console.log("Sending:", qty, partNo);

      const res = await ProjectUpdate({
        quantity: qty,
        partNo: partNo,
      });

      console.log("API RESPONSE:", res);

      message.success(res?.data?.message || "Updated successfully");

      refreshData(sessionStorage.getItem("part")?.toString());
    } catch (err) {
      console.error(err);

      message.error(
        err?.response?.data?.message || "Update failed"
      );
    }
  };

  // =========================
  // GET LOT DETAILS
  // =========================
  const Lotdetails = async () => {
    try {
      const lotId = selectedRow?.JobCardNo;

      if (!lotId) return;

      const res = await LotViews({
        lotId: String(lotId),
      });

      setRowData(res?.data?.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    Lotdetails();
  }, [selectedRow]);

  useEffect(() => {
    if (!selectedRow?.JobCardNo || !selectedRow) {
      setRowData([])
    }
  }, [selectedRow])

  return (
    <>
      {/* PDF CONTENT */}
      <div
        style={{
          position: "absolute",
          left: "-9999px",
          top: 0,
        }}
      >
        <div ref={pdfRef} id="print-area">
          <WorkInProgressTag data={selectedRow} />
        </div>
      </div>

      <div
        style={{
          display: isMobile ? "block" : "flex",
          flexDirection: isMobile ? "column" : "row",
          width: "100%",
          gap: 10,
          marginTop: 5,
        }}
      >
        {/* LEFT PANEL */}
        <div
          style={{
            width: isMobile ? "100%" : "35%",
          }}
        >
          <Card
            title="Item Details"
            style={{}}
            bodyStyle={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div>
              <b>Item Description:</b>
              <div>{selectedRow?.Description || "-"}</div>
            </div>

            <div>
              <b>Required Qty:</b>
              <div>{selectedRow?.Quantity || "-"}</div>
            </div>

            <div>
              <b>Completed Qty:</b>
              <div>{selectedRow?.Complete || "-"}</div>
            </div>

            <div>
              <b>Balance Qty:</b>
              <div>{selectedRow?.Pending || "-"}</div>
            </div>

            <div>
              <b>Colour:</b>
              <div>{selectedRow?.Colour || "-"}</div>
            </div>

            <div>
              <b>Lot Entry</b>
            </div>

            <Input
              value={requiredQty}
              onChange={(e) =>
                setRequiredQty(e.target.value)
              }
              placeholder="Enter Lot"
            />

            <Button
              type="primary"
              onClick={() => {
                setRequiredQty(lotInput);
                setLotInput("");

                fetchData(
                  requiredQty,
                  selectedRow?.Part_Number
                );
              }}
            >
              Enter
            </Button>
          </Card>
        </div>

        {/* RIGHT GRID */}
        <div
          style={{
            width: "100%",
            height: isMobile ? "300px" : "",
          }}
        >
          <Card
            title="Lot Details"
            extra={
              <Button
                type="primary"
                block={isMobile}
                onClick={handleDownload}
              >
                Download
              </Button>
            }
            style={{ height: "100%" }}
            bodyStyle={{ height: "calc(100% - 55px)" }}
          >
            <div
              className="ag-theme-alpine"
              style={{
                width: "100%",
                height: "100%",
              }}
            >
              <AgGridReact
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={{
                  flex: 1,
                  minWidth: 120,
                  resizable: true,
                }}
              />
            </div>
          </Card>
        </div>
      </div>

      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            backgroundColor: "rgba(0,0,0,0.3)",
          }}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            style={{ backgroundColor: 'white', padding: 20, borderRadius: 10, width: '50%' }}
          >
            <Form.Item
              label="Lot ID"
              name="tabName"

            >
              <Input readOnly />
            </Form.Item>

            <Form.Item
              label="Quantity"
              name="qty"
              rules={[
                {
                  required: true,
                  message: "Please enter Quantity",
                },
                {
                  pattern: /^[0-9]+$/,
                  message: "Only numbers are allowed",
                },
              ]}

            >
              <Input placeholder="Enter Quantity" Text="number" />
            </Form.Item>

            <Form.Item
              label="User"
              name="user"

            >
              <Input readOnly />
            </Form.Item>

            <Form.Item
              label="Moved To"
              name="moved"

            >
              <Input readOnly />
            </Form.Item>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 12,
                marginTop: 20,
              }}
            >
              <Button onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>

              <Button
                type="primary"
                htmlType="submit"
              >
                Submit
              </Button>
            </div>
          </Form>
        </div>
      )}
    </>
  );
};

export default LotScreen;
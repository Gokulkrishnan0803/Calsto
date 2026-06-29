import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  message,
  Flex,
  Input,
} from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { getBarcodeDetails } from "../../services/api";

export default function TracelabilityMachine() {
  const [selectedBarcode, setSelectedBarcode] = useState(null);
  const [searchBarcode, setSearchBarcode] = useState("");
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [machines, setMachines] = useState([]);
  const [itemsPerRow, setItemsPerRow] = useState(4);

  // ✅ Responsive items per row
  useEffect(() => {
    const updateLayout = () => {
      if (window.innerWidth < 576) {
        setItemsPerRow(1); // Mobile
      } else if (window.innerWidth < 768) {
        setItemsPerRow(2); // Small tablet
      } else if (window.innerWidth < 1200) {
        setItemsPerRow(3); // Tablet
      } else {
        setItemsPerRow(4); // Desktop
      }
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  const handleSearch = () => {
    if (!searchBarcode.trim()) {
      message.warning("Please enter a barcode");
      return;
    }
    setSelectedBarcode(searchBarcode);
    loadDetails(searchBarcode);
  };

  const loadDetails = (barcode) => {
    setLoading(true);

    getBarcodeDetails({ barcode })
      .then((res) => {
        const rows = res.data?.data?.filter((r) => r?.LineType) || [];
        setTableData(rows);
        setMachines(res.data?.machines || []);
      })
      .catch((err) =>
        message.error(
          err.response?.data?.message || "Error loading barcode trace data"
        )
      )
      .finally(() => setLoading(false));
  };

  // ✅ Split machines dynamically
  const rows = [];
  for (let i = 0; i < machines.length; i += itemsPerRow) {
    rows.push(machines.slice(i, i + itemsPerRow));
  }

  return (
    <div>
      <Card
        className="app_parent_card"
        title={
          <Flex
            justify="center"
            align="center"
            gap="small"
            wrap="wrap"
          >
            <Input
              placeholder="Enter Barcode"
              value={searchBarcode}
              style={{ width: "100%", maxWidth: 400 }}
              onChange={(e) => setSearchBarcode(e.target.value)}
              onPressEnter={handleSearch}
            />
            <Button
              type="primary"
              onClick={handleSearch}
              disabled={!searchBarcode.trim()}
              loading={loading}
            >
              Search
            </Button>
            <Button
              onClick={() => {
                setSearchBarcode("");
                setSelectedBarcode(null);
                setTableData([]);
                setMachines([]);
              }}
            >
              Reset
            </Button>
          </Flex>
        }
      >
        {/* PROCESS FLOW */}
        <div
          style={{
            marginTop: 20,
            padding: window.innerWidth < 576 ? 15 : 25,
            background: "#f5f5f5",
            borderRadius: 12,
          }}
        >
          {rows.map((row, rowIndex) => {
            const isReverse = rowIndex % 2 !== 0;
            const orderedRow = isReverse ? [...row].reverse() : row;

            return (
              <React.Fragment key={rowIndex}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",

                    gap: window.innerWidth < 576 ? 12 : 20,
                    marginBottom: 30,
                  }}
                >
                  {orderedRow.map((machine, index) => {
                    const machineRecord = tableData.find(
                      (r) => r.MachineName === machine.MachineName
                    );

                    const isActive = !!machineRecord;

                    return (
                      <React.Fragment key={machine.MachineId}>
                        {/* MACHINE CARD */}
                        <div
                          style={{
                            flex: "1 1 180px",
                            maxWidth: 220,
                            padding: "12px 14px",
                            borderRadius: 12,
                            background: isActive
                              ? "#f6ffed"
                              : "#fff1f0",
                            border: `1.5px solid ${isActive ? "#52c41a" : "#ff4d4f"
                              }`,
                            textAlign: "center",
                            fontWeight: 600,
                            boxShadow:
                              "0 3px 8px rgba(0,0,0,0.05)",
                          }}
                        >
                          <div
                            style={{
                              color: isActive
                                ? "#389e0d"
                                : "#cf1322",
                              marginBottom: 4,
                              fontSize: 14,
                            }}
                          >
                            {machine.MachineName}
                          </div>

                          <div
                            style={{
                              fontSize: 13,
                              color: "#666",
                            }}
                          >
                            {machineRecord?.Date_time
                              ? new Date(
                                machineRecord.Date_time
                              ).toLocaleString()
                              : "Not Run"}
                          </div>
                        </div>

                        {/* HORIZONTAL ARROW */}
                        {index !== orderedRow.length - 1 &&
                          itemsPerRow !== 1 && (
                            <ArrowRightOutlined
                              style={{
                                fontSize:
                                  window.innerWidth < 576
                                    ? 16
                                    : 20,
                                transform: isReverse
                                  ? "rotate(180deg)"
                                  : "none",
                                color: "#aaa",
                                alignSelf: "center",
                              }}
                            />
                          )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* VERTICAL ARROW BETWEEN ROWS */}
                {/* VERTICAL ARROW BETWEEN ROWS */}
                {/* VERTICAL ARROW BETWEEN ROWS */}
{rowIndex !== rows.length - 1 && itemsPerRow !== 1 && (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      marginBottom: 30,
    }}
  >
    <div
      style={{
        width: "fit-content",
        display: "flex",
        justifyContent:
          (rowIndex + 1) % 2 === 0
            ? "flex-start"
            : "flex-end",
      }}
    >
      <ArrowRightOutlined
        style={{
          fontSize: 24,
          transform: "rotate(90deg)",
          color: "#aaa",
        }}
      />
    </div>
  </div>
)}
              </React.Fragment>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
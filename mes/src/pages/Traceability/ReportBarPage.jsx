import React from "react";
import { Card, Row, Col, Statistic } from "antd";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend
);

export const ReportDashboard = ({ tableData }) => {
  return (
    <div
      style={{
        padding: "40px",
        background: "#f4f6f9",
        minHeight: "100vh",
      }}
    >
      {tableData.map((item, index) => (
        <Card
          key={index}
          bordered={false}
          style={{
            marginBottom: 40,
            borderRadius: 12,
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          }}
          bodyStyle={{ padding: 30 }}
        >
          {/* Header */}
          {item.processDetails && (
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                marginBottom: 30,
                borderBottom: "2px solid #eaeaea",
                paddingBottom: 10,
              }}
            >
              {item.LineType} - {item.MachineName}
            </div>
          )}

          {/* Process Graph Sections */}
          {item.processDetails &&
            Object.entries(item.processDetails).map(
              ([processName, records]) => {
                if (!Array.isArray(records) || records.length === 0)
                  return null;

                // 🔹 Calculate Status Count
                const statusCount = records.reduce((acc, curr) => {
                  const status =
                    curr["Overall_status"] ||
                    curr["Overall status"] ||
                    "Unknown";

                  acc[status] = (acc[status] || 0) + 1;
                  return acc;
                }, {});

                const total = records.length;
                const okCount = statusCount["OK"] || 0;
                const ngCount =
                  (statusCount["NG"] || 0) +
                  (statusCount["Not OK"] || 0) +
                  (statusCount["NOK"] || 0);

                const chartData = {
                  labels: Object.keys(statusCount),
                  datasets: [
                    {
                      label: "Count",
                      data: Object.values(statusCount),
                      backgroundColor: [
                        "#22c55e",
                        "#ef4444",
                        "#f59e0b",
                        "#3b82f6",
                      ],
                    },
                  ],
                };

                return (
                  <div key={processName} style={{ marginBottom: 50 }}>
                    {/* Process Title */}
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        marginBottom: 20,
                        color: "#1f2937",
                      }}
                    >
                      {processName} Summary
                    </div>

                    {/* Summary Cards */}
                    <Row gutter={16} style={{ marginBottom: 30 }}>
                      <Col span={6}>
                        <Card>
                          <Statistic
                            title="Total"
                            value={total}
                          />
                        </Card>
                      </Col>

                      <Col span={6}>
                        <Card>
                          <Statistic
                            title="OK"
                            value={okCount}
                            valueStyle={{ color: "#22c55e" }}
                          />
                        </Card>
                      </Col>

                      <Col span={6}>
                        <Card>
                          <Statistic
                            title="NG"
                            value={ngCount}
                            valueStyle={{ color: "#ef4444" }}
                          />
                        </Card>
                      </Col>

                      <Col span={6}>
                        <Card>
                          <Statistic
                            title="Pass %"
                            value={
                              total > 0
                                ? ((okCount / total) * 100).toFixed(1)
                                : 0
                            }
                            suffix="%"
                          />
                        </Card>
                      </Col>
                    </Row>

                    {/* Bar Graph */}
                    <div style={{ height: 300 }}>
                      <Bar
                        data={chartData}
                        options={{
                          responsive: true,
                          plugins: {
                            legend: {
                              position: "top",
                            },
                          },
                        }}
                      />
                    </div>
                  </div>
                );
              }
            )}
        </Card>
      ))}
    </div>
  );
};

export default ReportDashboard;
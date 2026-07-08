import React from "react";
import { Card, Typography } from "antd";
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line,
  Area,
  LabelList,
} from "recharts";

const { Title, Text } = Typography;

export default function DashboardChart({ data }) {
  return (
    <Card
      bordered={false}
      style={{
        borderRadius: 18,
        boxShadow: "0 10px 30px rgba(0,0,0,.08)",
        height: "100%",
      }}
      bodyStyle={{
        padding: 24,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 25,
        }}
      >
        <div>
          <Title
            level={4}
            style={{
              marginBottom: 0,
            }}
          >
            Fixture Analysis
          </Title>

          <Text type="secondary">
            Last 7 Days Production Overview
          </Text>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={420}>
        <ComposedChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            left: 0,
            bottom: 10,
          }}
        >
          {/* Gradients */}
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
              <stop
                offset="5%"
                stopColor="#52C41A"
                stopOpacity={0.35}
              />

              <stop
                offset="95%"
                stopColor="#52C41A"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#EAEAEA"
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tick={{
              fontSize: 13,
            }}
          />

          <YAxis
            yAxisId="left"
            tick={{
              fontSize: 13,
            }}
          />

          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{
              fontSize: 13,
            }}
          />

          <Tooltip />

          <Legend />

          {/* Area */}
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="cumulative"
            fill="url(#areaGradient)"
            stroke="#52C41A"
            strokeWidth={2}
            name="Cumulative"
          />

          {/* Bar */}
          <Bar
            yAxisId="left"
            dataKey="fixtures"
            fill="url(#barGradient)"
            radius={[8, 8, 0, 0]}
            barSize={40}
            name="Fixtures"
          >
            <LabelList
              dataKey="fixtures"
              position="top"
            />
          </Bar>

          {/* Line */}
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="enquiries"
            stroke="#FA8C16"
            strokeWidth={3}
            dot={{
              r: 5,
              fill: "#FA8C16",
            }}
            activeDot={{
              r: 7,
            }}
            name="Enquiries"
          >
            <LabelList
              dataKey="enquiries"
              position="top"
            />
          </Line>
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  );
}
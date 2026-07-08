import React from "react";
import {
  Row,
  Col,
  Card,
  Typography,
} from "antd";

import {
  DatabaseOutlined,
  AppstoreOutlined,
  ToolOutlined,
  UserOutlined,
  FileTextOutlined,
  ArrowUpOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

const statConfig = [
  {
    key: "totalRecords",
    title: "Total Records",
    color: "#1677ff",
    bg: "#EAF4FF",
    icon: <DatabaseOutlined />,
  },
  {
    key: "totalComponents",
    title: "Components",
    color: "#52c41a",
    bg: "#EEFCE8",
    icon: <AppstoreOutlined />,
  },
  {
    key: "totalMachines",
    title: "Machines",
    color: "#722ED1",
    bg: "#F3EBFF",
    icon: <ToolOutlined />,
  },
  {
    key: "totalDesigners",
    title: "Designers",
    color: "#FA8C16",
    bg: "#FFF4E8",
    icon: <UserOutlined />,
  },
  {
    key: "totalDraftsman",
    title: "Draftsman",
    color: "#13C2C2",
    bg: "#E8FFFF",
    icon: <FileTextOutlined />,
  },
];

export default function DashboardStats({ stats }) {
  return (
    <Row gutter={[20, 20]} style={{ marginBottom: 25 }}>
      {statConfig.map((item) => (
        <Col xs={24} sm={12} md={12} lg={8} xl={4.8} key={item.key}>
          <Card
            bordered={false}
            hoverable
            style={{
              borderRadius: 18,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              height: 145,
              transition: ".3s",
            }}
            bodyStyle={{
              padding: 22,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <Text
                  style={{
                    color: "#7B8794",
                    fontSize: 15,
                  }}
                >
                  {item.title}
                </Text>

                <Title
                  level={2}
                  style={{
                    margin: "10px 0 0",
                    color: "#1F2937",
                  }}
                >
                  {stats[item.key]}
                </Title>

                <div
                  style={{
                    marginTop: 10,
                    color: "#52c41a",
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  <ArrowUpOutlined /> +8.5%
                </div>
              </div>

              <div
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: 18,
                  background: item.bg,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: item.color,
                  fontSize: 28,
                }}
              >
                {item.icon}
              </div>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
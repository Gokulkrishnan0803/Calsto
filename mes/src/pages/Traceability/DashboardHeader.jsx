import React, { useEffect, useState } from "react";
import {
  Layout,
  Avatar,
  Badge,
  Input,
  Space,
  Typography,
} from "antd";
import {
  BellOutlined,
  SearchOutlined,
  UserOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";

const { Header } = Layout;
const { Title, Text } = Typography;

export default function DashboardHeader() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <Header
      style={{
        background: "#fff",
        padding: "0 28px",
        height: 72,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderRadius: 16,
        marginBottom: 24,
        boxShadow: "0 4px 16px rgba(0,0,0,.08)",
      }}
    >
      {/* Left */}
      <Space size={16}>
        <img
          src="/images/logo.png"
          alt="Logo"
          style={{
            width: 45,
            height: 45,
            objectFit: "contain",
          }}
        />

        <div>
          <Title
            level={4}
            style={{
              margin: 0,
              color: "#1F2937",
            }}
          >
            Fixture Dashboard
          </Title>

          <Text
            type="secondary"
            style={{ fontSize: 13 }}
          >
            Monitor production and fixture status
          </Text>
        </div>
      </Space>

      {/* Center */}
      <div
        style={{
          width: "35%",
        }}
      >
        <Input
          allowClear
          placeholder="Search..."
          prefix={<SearchOutlined />}
          style={{
            borderRadius: 30,
            height: 42,
          }}
        />
      </div>

      {/* Right */}
      <Space size={20}>
        <Space>
          <CalendarOutlined
            style={{
              color: "#1677ff",
            }}
          />

          <Text strong>
            {currentTime.toLocaleDateString()}
          </Text>
        </Space>

        <Space>
          <ClockCircleOutlined
            style={{
              color: "#52c41a",
            }}
          />

          <Text strong>
            {currentTime.toLocaleTimeString()}
          </Text>
        </Space>

        <Badge count={5}>
          <BellOutlined
            style={{
              fontSize: 22,
              cursor: "pointer",
            }}
          />
        </Badge>

        <Space>
          <Avatar
            size={42}
            style={{
              background: "#1677ff",
            }}
            icon={<UserOutlined />}
          />

          <div>
            <Text strong>
              Admin
            </Text>

            <br />

            <Text
              type="secondary"
              style={{
                fontSize: 12,
              }}
            >
              Administrator
            </Text>
          </div>
        </Space>
      </Space>
    </Header>
  );
}
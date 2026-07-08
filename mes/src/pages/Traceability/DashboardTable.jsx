import React, { useState } from "react";
import {
  Card,
  Table,
  Tag,
  Typography,
  Input,
  Space,
} from "antd";
import {
  SearchOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const getStatusColor = (status) => {
  switch (status) {
    case "Accepted":
      return "success";

    case "Raised":
      return "warning";

    case "Rejected":
      return "error";

    case "Scheduled":
      return "processing";

    default:
      return "default";
  }
};

export default function DashboardTable({
  data,
  loading,
}) {
  const [searchText, setSearchText] = useState("");

  const filteredData = data.filter((item) =>
    Object.values(item).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(searchText.toLowerCase())
    )
  );

  const columns = [
    {
      title: "Customer",
      dataIndex: "Customer",
      key: "Customer",
      width: 180,
      ellipsis: true,

      render: (text) => (
        <Text strong>{text}</Text>
      ),
    },
    {
      title: "Fixture",
      dataIndex: "GID",
      key: "GID",
      width: 100,
      align: "center",
    },
    {
      title: "New",
      dataIndex: "TotalNewFixtures",
      key: "TotalNewFixtures",
      width: 90,
      align: "center",
    },
    {
      title: "Duplicate",
      dataIndex: "TotalDuplication",
      key: "TotalDuplication",
      width: 100,
      align: "center",
    },
    {
      title: "Net",
      dataIndex: "NetFixtures",
      key: "NetFixtures",
      width: 80,
      align: "center",
    },
    {
      title: "Status",
      dataIndex: "NewFixture",
      key: "NewFixture",
      width: 130,
      align: "center",

      render: (status) => (
        <Tag
          color={getStatusColor(status)}
          style={{
            borderRadius: 30,
            padding: "4px 14px",
            fontWeight: 600,
            fontSize: 12,
            minWidth: 90,
            textAlign: "center",
          }}
        >
          {status}
        </Tag>
      ),
    },
  ];

  return (
    <Card
      bordered={false}
      style={{
        borderRadius: 18,
        boxShadow: "0 10px 25px rgba(0,0,0,.08)",
        height: "100%",
      }}
      bodyStyle={{
        padding: 20,
      }}
    >
      {/* Header */}
      <Space
        direction="vertical"
        style={{
          width: "100%",
          marginBottom: 20,
        }}
      >
        <Title
          level={4}
          style={{
            margin: 0,
          }}
        >
          Recent Fixture Records
        </Title>

        <Text type="secondary">
          Latest fixture activities
        </Text>

        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Search customer, fixture..."
          value={searchText}
          onChange={(e) =>
            setSearchText(e.target.value)
          }
          style={{
            borderRadius: 25,
            height: 40,
          }}
        />
      </Space>

      <Table
        loading={loading}
        columns={columns}
        dataSource={filteredData}
        rowKey={(record) => record.GID}
        pagination={{
          pageSize: 8,
          showSizeChanger: false,
        }}
        scroll={{
          y: 430,
        }}
        size="middle"
        bordered={false}
      />
    </Card>
  );
}
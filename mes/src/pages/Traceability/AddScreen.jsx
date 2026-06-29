import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  Select,
  Checkbox,
  Button,
  message,
  Table,
  Grid,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons";

import {
  InsertViews,
  TabViews,
  updateTab,
  Views,
} from "../../../../container/src/service/api";

const { Option } = Select;
const { useBreakpoint } = Grid;

const CreateReportModal = ({ onCancel }) => {
  const [form] = Form.useForm();
  const screens = useBreakpoint();

  const [data, setData] = useState([]);
  const [selectedApp, setSelectedApp] = useState("");
  const [menuList, setMenuList] = useState([]);
  const [showPopUp, setShowPopUp] = useState(false);
  const [edit, setEdit] = useState(false);

  const isMobile = !screens.md;

  const getViews = async () => {
    try {
      const view = await Views();
      setData(view.data?.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const getView = async () => {
    try {
      const response = await TabViews();

      const formattedMenu = response.data.data.map((item, index) => ({
        key: item.Id,
        tabId: item.Id,
        route: "projects",
        label: item.TabName,
        viewsName: item.ViewsName,
        projectDetails: item.ProjectDetails,
        applicationName: item.ApplicationName,
        subMenus: item.subMenus || item.SubMenus || [],
      }));

      setMenuList(formattedMenu);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getView();
    getViews();
  }, []);

  const applications = [
    ...new Set(data.map((item) => item.DatabaseName)),
  ];

  const procedures = data.filter(
    (item) => item.DatabaseName === selectedApp
  );

  const onFinish = async (values) => {
    try {
      const payload = {
        tabName: values.tabName,
        application: values.application,
        procedure: values.procedure,
        projectDetails: values.projectDetails || false,
        subMenus: values.subMenus || [],
      };

      const payloads = {
        key: form.getFieldValue("tabId"),
        tabName: values.tabName,
        application: values.application,
        procedure: values.procedure,
        projectDetails: values.projectDetails || false,
        subMenus: values.subMenus || [],
      };

      if (!edit) {
        await InsertViews(payload);

        message.success("Data inserted successfully");

        form.resetFields();
      } else {
        const response = await updateTab(payloads);

        message.success(response?.data?.message);

        setEdit(false);
        setShowPopUp(false);
      }

      if (onCancel) {
        onCancel();
      }
    } catch (error) {
      console.log(error);

      message.error(
        error?.response?.data?.message || "Insert failed"
      );
    }
  };

  const columns = [
    {
      title: "S.No",
      key: "sno",
      render: (_, __, index) => index + 1,
      width: 80,
    },
    {
      title: "Tab Name",
      dataIndex: "label",
      key: "label",
    },
    {
      title: "Views Name",
      dataIndex: "viewsName",
      key: "viewsName",
    },
    {
      title: "Project Details",
      dataIndex: "projectDetails",
      key: "projectDetails",
      render: (value) => (value === "1" ? "Yes" : "No"),
    },
    {
      title: "Application",
      dataIndex: "applicationName",
      key: "applicationName",
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => (
        <EditOutlined
          style={{
            color: "#1677ff",
            fontSize: "18px",
            cursor: "pointer",
          }}
          onClick={() => handleEdit(record)}
        />
      ),
    },
  ];

  const handleEdit = async (record) => {
    try {
      setEdit(true);
      setShowPopUp(true);

      setSelectedApp(record.applicationName);

      form.setFieldsValue({
        tabId: record.tabId,
        tabName: record.label,
        application: record.applicationName,
        procedure: record.viewsName,
        projectDetails: record.projectDetails === "1",

        subMenus:
          record.subMenus?.map((item) => ({
            subMenu_id: item.Menu_id,
            label: item.label,
            application: item.application,
            viewName: item.viewName,
            projectDetails: item.projectDetails === "1",
          })) || [],
      });
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div>
      {/* MODAL */}
      {showPopUp && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            width: "100%",
            height: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            backgroundColor: "rgba(0,0,0,0.3)",
            padding: isMobile ? 10 : 20,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: 10,
              width: isMobile ? "100%" : "70%",
              maxHeight: "95vh",
              overflowY: "auto",
              padding: isMobile ? 15 : 25,
            }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
            >
              {/* TAB NAME */}
              <Form.Item
                label="Tab name"
                name="tabName"
                rules={[
                  {
                    required: true,
                    message: "Please enter tab name",
                  },
                ]}
              >
                <Input placeholder="Enter Tab name" />
              </Form.Item>

              {/* APPLICATION */}
              <Form.Item
                label="Application"
                name="application"
                rules={[
                  {
                    required: true,
                    message: "Please select application",
                  },
                ]}
              >
                <Select
                  placeholder="Select application"
                  onChange={(value) => {
                    setSelectedApp(value);

                    form.setFieldsValue({
                      procedure: undefined,
                    });
                  }}
                >
                  {applications.map((app, index) => (
                    <Option key={index} value={app}>
                      {app}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {/* PROCEDURE */}
              <Form.Item
                label="Procedure"
                name="procedure"
                rules={[
                  {
                    required: true,
                    message: "Please select procedure",
                  },
                ]}
              >
                <Select placeholder="Select procedure">
                  {procedures.map((item, index) => (
                    <Option
                      key={index}
                      value={item.TABLE_NAME}
                    >
                      {item.TABLE_NAME}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {/* CHECKBOX */}
              <Form.Item
                name="projectDetails"
                valuePropName="checked"
              >
                <Checkbox>
                  Project Details required
                </Checkbox>
              </Form.Item>

              {/* SUB MENU */}
              <Form.List name="subMenus">
                {(fields, { add, remove }) => (
                  <>
                    <h3>Sub menu</h3>

                    {fields.map(({ key, name, ...restField }) => (
                      <div
                        key={key}
                        style={{
                          display: "flex",
                          flexDirection: isMobile
                            ? "column"
                            : "row",
                          gap: 10,
                          marginBottom: 15,
                          border: "1px solid #f0f0f0",
                          padding: 12,
                          borderRadius: 8,
                        }}
                      >
                        {/* TAB */}
                        <Form.Item
                          {...restField}
                          name={[name, "label"]}
                          style={{
                            marginBottom: 0,
                            width: isMobile ? "100%" : "25%",
                          }}
                        >
                          <Input placeholder="Enter Tab Name" />
                        </Form.Item>

                        {/* APPLICATION */}
                        <Form.Item
                          {...restField}
                          label="Application"
                          name={[name, "application"]}
                          rules={[
                            {
                              required: true,
                              message: "Please select application",
                            },
                          ]}
                          style={{
                            marginBottom: 0,
                            width: isMobile ? "100%" : "25%",
                          }}
                        >
                          <Select
                            placeholder="Select application"
                            onChange={(value) => {
                              setSelectedApp(value);

                              // form.setFieldsValue({
                              //   viewName: undefined,
                              // });
                            }}
                          >
                            {applications.map((app, index) => (
                              <Option key={index} value={app}>
                                {app}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>

                        {/* VIEW NAME */}
                        <Form.Item
                          {...restField}
                          label="View Name"
                          name={[name, "viewName"]}
                          rules={[
                            {
                              required: true,
                              message: "Please select view name",
                            },
                          ]}
                          style={{
                            marginBottom: 0,
                            width: isMobile ? "100%" : "25%",
                          }}
                        >
                          <Select placeholder="Select view name">
                            {procedures.map((item, index) => (
                              <Option
                                key={index}
                                value={item.TABLE_NAME}
                              >
                                {item.TABLE_NAME}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>

                        {/* CHECKBOX */}
                        <Form.Item
                          {...restField}
                          name={[name, "projectDetails"]}
                          valuePropName="checked"
                          style={{
                            marginBottom: 0,
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Checkbox>Required</Checkbox>
                        </Form.Item>

                        {/* DELETE */}
                        <DeleteOutlined
                          onClick={() => remove(name)}
                          style={{
                            color: "red",
                            cursor: "pointer",
                            fontSize: 18,
                            alignSelf: isMobile
                              ? "flex-end"
                              : "center",
                          }}
                        />
                      </div>
                    ))}

                    <Button
                      type="dashed"
                      onClick={() => add()}
                      block
                      icon={<PlusOutlined />}
                    >
                      Add
                    </Button>
                  </>
                )}
              </Form.List>

              {/* BUTTONS */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexDirection: isMobile ? "column" : "row",
                  gap: 12,
                  marginTop: 20,
                }}
              >
                <Button
                  block={isMobile}
                  onClick={() => {
                    setShowPopUp(false);
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="primary"
                  htmlType="submit"
                  block={isMobile}
                >
                  Submit
                </Button>
              </div>
            </Form>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div style={{ padding: isMobile ? 10 : 20 }}>
        <Button
          type="default"
          icon={<PlusOutlined />}
          onClick={() => setShowPopUp(true)}
          style={{ marginBottom: 15 }}
        >
          Add
        </Button>

        <div style={{ overflowX: "auto" }}>
          <Table
            columns={columns}
            dataSource={menuList}
            bordered
            pagination={{
              pageSize: 5,
            }}
            scroll={{ x: 800 }}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateReportModal;
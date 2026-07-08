import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Input,
  Select,
  DatePicker,
  Statistic,
  Button,
  InputNumber,
  Space,
  Table,
  Collapse,
  message
} from "antd";
import {
  DatabaseOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ToolOutlined,
  PlusOutlined,
  BuildOutlined,
  DeleteOutlined,
  ClusterOutlined,
  DeploymentUnitOutlined,
  ArrowLeftOutlined,
  RollbackOutlined
} from "@ant-design/icons";
import { AgGridReact } from "ag-grid-react";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import FixtureSetupTab from "./FixtureSetup";
import { getCustomer, insertFix, setSetup } from "../../services/api";
import { useNavigate, useLocation } from "react-router-dom";

const { Option } = Select;

const Fixture = () => {
  const [form] = Form.useForm();
  const { Panel } = Collapse;
  const location = useLocation();

  const fixture = location.state;
  console.log("fixture", fixture);
  const navigate = useNavigate();

  const [dataSource, setDataSource] = useState([
    {
      key: 1,
      siNo: 1,
      drawingNumberRev: "123458",
      calDrgCodeRev: "2235 C",
      developmentType: "New",
      material: "Cast Iron",
      castingType: "GDC",
      noOfOperation: 2,
      weightKg: 80,
      outerSize: "100x80x50",
    },
  ]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [customer, setCustomer] = useState(null);
  
  const getFixtureSetup = async (id) => {
    try {
      const setup = await setSetup({ id: id });

      console.log(setup.data.setupData);
      console.log(setup.data.requestDetails);

      // setSetupData(setup.data.setupData);
      // setRequestDetails(setup.data.requestDetails);
    } catch (err) {
      console.error(err);
    }
  };

  const customerRes = async () => {
    try {
      const res = await getCustomer();
      console.log(res.data)
      setCustomer(res.data.message)
    } catch (err) {

    }
  }

  useEffect(() => {
    if (!customer){
      customerRes();
      }
  }, [customer])

  useEffect(() => {
    getFixtureSetup(fixture?.GID)
  }, [fixture]);

  const handleAddRow = () => {
    setDataSource((prev) => [
      ...prev,
      {
        key: Date.now(),
        siNo: prev.length + 1,
        drawingNumberRev: "",
        calDrgCodeRev: "",
        developmentType: "",
        material: "Cast Iron",
        castingType: "GDC",
        noOfOperation: "",
        weightKg: "",
        outerSize: "",
      },
    ]);
  };

  const handleDelete = (key) => {
    const updated = dataSource
      .filter((item) => item.key !== key)
      .map((item, index) => ({
        ...item,
        siNo: index + 1,
      }));

    setDataSource(updated);
  };

  const updateCell = (key, field, value) => {
    setDataSource((prev) =>
      prev.map((row) =>
        row.key === key
          ? { ...row, [field]: value }
          : row
      )
    );
  };

  const columns = [
    {
      title: "Drawing Number - Rev",
      render: (_, field) => (
        <Form.Item
          name={[field.name, "drawingNumberRev"]}
          rules={[
            {
              required: true,
              message: "Please enter Drawing Number",
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Input />
        </Form.Item>
      ),
    },

    {
      title: "CAL Drg Code - Rev",
      render: (_, field) => (
        <Form.Item
          name={[field.name, "calDrgCodeRev"]}
          rules={[
            {
              required: true,
              message: "Please enter CAL Drg Code",
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Input
            onChange={(e) => {
              const value = e.target.value;

              // Auto select first available row
              if (
                value &&
                selectedRowKeys.length === 0
              ) {
                setSelectedRowKeys([field.key]);
                handleRowSelect(field);
              }
            }}
          />
        </Form.Item>
      ),
    },

    {
      title: "Development Type",
      render: (_, field) => (
        <Form.Item
          name={[field.name, "developmentType"]}
          rules={[
            {
              required: true,
              message: "Please select Development Type",
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Select>
            <Select.Option value="New">New</Select.Option>
            <Select.Option value="Rampup">Rampup</Select.Option>
          </Select>
        </Form.Item>
      ),
    },

    {
      title: "Material",
      width: 150,
      render: (_, field) => (
        <Form.Item
          name={[field.name, "material"]}
          rules={[
            {
              required: true,
              message: "Please select Material",
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Select placeholder="Select Material">
            <Select.Option value="Cast Iron">Cast Iron</Select.Option>
            <Select.Option value="Steel">Steel</Select.Option>
            <Select.Option value="Aluminium">Aluminium</Select.Option>
          </Select>
        </Form.Item>
      ),
    },

    {
      title: "Casting Type",
      width: 140,
      render: (_, field) => (
        <Form.Item
          name={[field.name, "castingType"]}
          rules={[
            {
              required: true,
              message: "Please select Casting Type",
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Select placeholder="Select Casting Type">
            <Select.Option value="GDC">GDC</Select.Option>
            <Select.Option value="LPDC">LPDC</Select.Option>
          </Select>
        </Form.Item>
      ),
    },

    {
      title: "Weight (kg)",
      width: 120,
      render: (_, field) => (
        <>
          {/* Hidden field - included in form values but not shown */}
          <Form.Item
            name={[field.name, "noOfOperation"]}
            hidden
          >
            <Input />
          </Form.Item>

          <Form.Item
            name={[field.name, "weightKg"]}
            rules={[
              {
                required: true,
                message: "Please enter Weight",
              },
            ]}
            style={{ marginBottom: 0 }}
          >
            <InputNumber
              min={0}
              style={{ width: "100%" }}
            />
          </Form.Item>
        </>
      ),
    },

    {
      title: "Outer Size (mm)",
      width: 150,
      render: (_, field) => (
        <Form.Item
          name={[field.name, "outerSize"]}
          rules={[
            {
              required: true,
              message: "Please enter Outer Size",
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Input />
        </Form.Item>
      ),
    },
  ];

  const drawingDetails = Form.useWatch("partDetails", form);



  useEffect(() => {
    form.setFieldsValue({
      partDetails: [
        {
          siNo: 1,
        },
      ],
    });
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (!selectedRowData?.calDrgCodeRev) {
        message.error("Please select a drawing before submitting");
        return;
      }
      const allValues = form.getFieldsValue(true);
      const totalNewFixtures =
        allValues.fixtureSetups?.reduce(
          (sum, item) => sum + Number(item.newFixtures || 0),
          0
        ) || 0;

      const totalDuplication =
        allValues.fixtureSetups?.reduce(
          (sum, item) => sum + Number(item.duplication || 0),
          0
        ) || 0;

      const netFixtures = totalNewFixtures + totalDuplication;
      console.log(allValues);
      const payload = {
        customer: allValues.customer,
        partName: allValues.partName,
        fixtureOwner: allValues.fixtureOwner,
        customerPONumber: allValues.customerPONumber,
        volumePerDay: allValues.volumePerDay,
        cycleTimePerPart: allValues.cycleTimePerPart,
        primaryMachine: selectedRowData?.calDrgCodeRev,
        productionTeam: allValues.productionTeam,
        qualityTeam: allValues.qualityTeam,
        foundryTeam: allValues.foundryTeam,
        toolingTeam: allValues.toolingTeam,
        sampleLocation: allValues.sampleLocation,
        productionLocation: allValues.productionLocation,
        requestedBy: sessionStorage.getItem('Username') || null,
        approvedBy: null,

        designRequiredDate: allValues.designRequiredDate?.format(
          "YYYY-MM-DD"
        ),
        fixtureRequiredDate: allValues.fixtureRequiredDate?.format(
          "YYYY-MM-DD"
        ),
        sampleSubmissionDate: allValues.sampleSubmissionDate?.format(
          "YYYY-MM-DD"
        ),


        totalNewFixtures: totalNewFixtures,
        totalDuplication: totalDuplication,
        netFixtures: netFixtures,

        // Part Details Array
        partDetails:
          allValues.partDetails?.map((item) => ({
            drawingNumberRev: item.drawingNumberRev ?? null,
            calDrgCodeRev: item.calDrgCodeRev ?? null,
            developmentType: item.developmentType ?? null,
            material: item.material ?? null,
            castingType: item.castingType ?? null,
            noOfOperation: item.noOfOperation ?? null,
            weightKg: item.weightKg ?? null,
            outerSize: item.outerSize ?? null,
          })) || [],

        // Fixture Setup Array
        fixtureSetups:
          allValues.fixtureSetups?.map((setup) => ({
            fixtureID: setup.fixtureID ?? null,
            primaryOP: setup.primaryOP ?? null,
            secondaryOperations: setup.secondaryOperations ?? null,

            fixtureType: setup.fixtureType ?? null,
            massProduction: setup.massProduction ?? null,

            newFixtures: setup.newFixtures ?? null,
            duplication: setup.duplication ?? null,

            totalFixtureRequired: setup.totalFixtureRequired ?? null,

            zeroClampOption: setup.zeroClampOption ?? null,

            cycleTime: setup.cycleTime ?? null,
            remark: setup.remark ?? null,

            processPPT: setup.processPPT?.file?.name ?? null,

            machineType: setup.machineType ?? null,
            palletSize:
              setup.length && setup.width
                ? `${setup.length} X ${setup.width}`
                : null,
            hydInputType: setup.hydInputType ?? null,
            machineName: setup.machineName ?? null,

            indexerHeadDetails: setup.indexerHeadDetails ?? null,
            indexerTailDetails: setup.indexerTailDetails ?? null,

            refFixtureDetails: setup.refFixtureDetails ?? null,
            optionalDetails: setup.optionalDetails ?? null,

            inputCondition: setup.inputCondition ?? null,

            componentLocationDiameter:
              setup.componentLocationDiameter ?? null,

            restingArea: setup.restingArea ?? null,

            clampingArea: setup.clampingArea ?? null,

            operationDetails: setup.operationDetails ?? null,

            noOfPartInFixture: setup.noOfPartInFixture ?? null,

            specialTool: setup.specialTool ?? null,

            toolDrawingPDF:
              setup.toolDrawingPDF?.file?.name ?? null,
          })) || []

      };
      const res = await insertFix(payload);

      if (res.data.success) {
        console.log("Saved Successfully");
        message.success('Record created successfully')
        form.resetFields();
        setSelectedRowData(null)
        navigate('/mes/enquiry')
      }

    } catch (error) {
      console.log("ERROR:", error);
      console.log("MESSAGE:", error.message);

    }
  }

  const requiredRule = (field) => ({
    required: true,
    message: `Please enter ${field}`,
  });

  const requiredSelectRule = (field) => ({
    required: true,
    message: `Please select ${field}`,
  });
  const requiredSelectedFile = (field) => ({
    required: true,
    message: `Please attcah ${field}`,
  });

  const handleRowSelect = (field) => {
    const partDetails =
      form.getFieldValue("partDetails") || [];

    const selectedData = partDetails[field.name];
    console.log(selectedData)
    setSelectedRowData(selectedData)
  };

  const handleBack = () => {
    navigate(-1);
  };
  return (
    <div style={{

      marginTop: 64
    }}>
      {/* Source Details */}
      <div style={{ padding: 5 }}>
        {/* <div style={{ marginTop: 10 }}>
          <Button
            icon={<RollbackOutlined />}
            onClick={handleBack}
            style={{
              backgroundColor: "#997c15",
              color: "white",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Back
          </Button>
        </div> */}

        <Form layout="vertical" form={form} onFinish={handleSubmit}>
          <div style={{ marginTop: 10 }}>
            <Card
              title={
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <DatabaseOutlined
                    style={{
                      color: "#634f08",
                      fontSize: 30,
                      marginRight: 12,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      color: "#634f08",
                    }}
                  >
                    Source Details
                  </span>
                </div>
              }
              className="section-card"
              headStyle={{
                backgroundColor: "#997c159b",
                color: "#fff",
              }}
            >
              <Row gutter={[16, 16]}>


                <Col xs={24} md={6}>
                  <Form.Item
                    label="Customer"
                    name="customer"
                    rules={[requiredSelectRule("customer")]}
                  >
                    <Select placeholder="Select Customer">
                      {customer?.map((item) => (
    <Option key={item.UserId} value={item.Name}>
      {item.Name}
    </Option>
  ))}
                    </Select>
                  </Form.Item>
                </Col>

                <Col xs={24} md={6}>
                  <Form.Item
                    label="Part Name"
                    name="partName"
                    rules={[requiredRule("Part Name")]}
                  >
                    <Input />
                  </Form.Item>
                </Col>

                <Col xs={24} md={3}>
                  <Form.Item
                    label="Fixture Owner"
                    name="fixtureOwner"
                    rules={[requiredSelectRule("Fixture owner")]}
                  >
                    <Select>
                      <Option value="CUS">
                        Customer
                      </Option>

                      <Option value="CAL">
                        CAL
                      </Option>

                      <Option value="CUS/CAL">
                        Customer/CAL
                      </Option>
                    </Select>
                  </Form.Item>
                </Col>

                <Col xs={24} md={3}>
                  <Form.Item
                    label="Customer PO Number"
                    name="customerPONumber"
                    rules={[requiredSelectedFile("Customer PO Number")]}
                  >
                    <Input />
                  </Form.Item>
                </Col>

                <Col xs={24} md={3}>
                  <Form.Item
                    label="Volume / Day"
                    name="volumePerDay"
                    rules={[requiredRule("Volume Per Day"), {
                      pattern: /^\d+$/,
                      message: "Only numbers are allowed",
                    },]}
                  >
                    <Input />
                  </Form.Item>
                </Col>

                <Col xs={24} md={3}>
                  <Form.Item
                    label="Cycle Time (min/Part)"
                    name="cycleTimePerPart"
                    rules={[requiredRule("cycle time Per Day"),
                    {
                      pattern: /^\d+$/,
                      message: "Only numbers are allowed",
                    }
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>

                {/* <Col xs={24} md={3}>
                <Form.Item
                  label="Primary"
                  name="primaryMachine"
                >
                  <Input />
                </Form.Item>
              </Col> */}
              </Row>
            </Card>
          </div>

          <div style={{ marginTop: 10 }}>
            <Form.List name="partDetails">
              {(fields, { add, remove }) => (
                <Card
                  title={
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <BuildOutlined
                        style={{
                          color: "#634f08",
                          fontSize: 30,
                          marginRight: 12,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 18,
                          fontWeight: 600,
                          color: "#634f08",
                        }}
                      >
                        Part Details
                      </span>
                    </div>
                  }
                  extra={
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() =>
                        add({
                          drawingNumberRev: "",
                          calDrgCodeRev: "",
                          developmentType: "",
                          material: "Cast Iron",
                          castingType: "GDC",
                          noOfOperation: null,
                          weightKg: null,
                          outerSize: "",
                        })
                      }
                      style={{ backgroundColor: "#997c15", borderColor: "#997c15", color: "#fff" }}
                    >
                      Add Row
                    </Button>
                  }
                  headStyle={{
                    backgroundColor: "#997c159b",
                    color: "#fff",
                  }}
                >
                  <Table
                    rowKey="key"
                    dataSource={fields}
                    pagination={false}
                    rowSelection={{
                      type: "checkbox",
                      selectedRowKeys,
                      getCheckboxProps: (record) => ({
                        disabled: !drawingDetails?.[record.name]?.calDrgCodeRev,
                      }),
                      onSelect: (record) => {
                        if (selectedRowKeys.includes(record.key)) {
                          setSelectedRowKeys([]); // unselect
                        } else {
                          setSelectedRowKeys([record.key]); // select only one
                          handleRowSelect(record);
                        }
                      },
                    }}
                    columns={[
                      ...columns,
                      {
                        title: "Action",
                        render: (_, field) => (
                          <Button
                            danger
                            onClick={() => {
                              if (selectedRowKeys.includes(field.key)) {
                                setSelectedRowKeys([]);
                              }
                              remove(field.name);
                            }}
                          >
                            Delete
                          </Button>
                        ),
                      },
                    ]}
                  />
                </Card>
              )}
            </Form.List>

          </div>

          <div style={{ marginTop: 10 }}>
            <Collapse
              defaultActiveKey={["1"]}
              expandIconPosition="end"
              className="custom-collapse"
            >

              <Panel
                header={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontWeight: 600,
                      fontSize: 16,
                      color: "white",
                    }}
                  >
                    <TeamOutlined />
                    Team, Approval & Fixture Summary
                  </div>
                }

                key="0"
              >

                <Row gutter={[16, 16]}>
                  {/* Team Information */}
                  <Col xs={24} xl={10}>

                    <Card
                      title={
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <TeamOutlined
                            style={{
                              color: "#634f08",
                              fontSize: 30,
                              marginRight: 12,
                            }}
                          />
                          <span
                            style={{
                              fontSize: 18,
                              fontWeight: 600,
                              color: "#634f08",
                            }}
                          >
                            Development Information
                          </span>
                        </div>
                      }
                      className="section-card"
                      headStyle={{
                        backgroundColor: "#997c159b",
                        color: "#fff",
                      }}
                    >
                      <Row gutter={[12, 12]}>
                        <Col xs={24} sm={6}>
                          <Form.Item
                            label="Production Team"
                            name="productionTeam"
                            initialValue={null}
                          >
                            <Select
                              placeholder="Select Production Team"
                              allowClear
                              options={[
                                { value: "team_a", label: "Team A" },
                                { value: "team_b", label: "Team B" },
                                { value: "team_c", label: "Team C" },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            label="Tooling Team"
                            name="toolingTeam"
                            initialValue={null}
                          >
                            <Select
                              placeholder="Select Tooling Team"
                              allowClear
                              options={[
                                { value: "tooling_1", label: "Tooling Team 1" },
                                { value: "tooling_2", label: "Tooling Team 2" },
                                { value: "tooling_3", label: "Tooling Team 3" },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} sm={6}>
                          {/* <Col xs={24} md={6}> */}
                          <Form.Item
                            label="Foundry Team"
                            name="foundryTeam"
                            initialValue={null}
                          >
                            <Select
                              placeholder="Select Foundry Team"
                              allowClear
                              options={[
                                { value: "foundry_1", label: "Foundry Team 1" },
                                { value: "foundry_2", label: "Foundry Team 2" },
                                { value: "foundry_3", label: "Foundry Team 3" },
                              ]}
                            />
                          </Form.Item>
                          {/* </Col> */}
                        </Col>



                        <Col xs={24} sm={6}>
                          <Form.Item
                            label="Quality Team"
                            name="qualityTeam"
                            initialValue={null}
                          >
                            <Select
                              placeholder="Select Quality Team"
                              allowClear
                              options={[
                                { value: "quality_1", label: "Quality Team 1" },
                                { value: "quality_2", label: "Quality Team 2" },
                                { value: "quality_3", label: "Quality Team 3" },
                              ]}
                            />
                          </Form.Item>
                        </Col>

                      </Row>
                      <Row gutter={[12, 12]}>

                        <Col xs={24} md={12}>
                          <Form.Item
                            label="Sample Location"
                            name="sampleLocation"
                            rules={[requiredRule("Sample Location")]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>

                        <Col xs={24} md={12}>
                          <Form.Item
                            label="Production Location"
                            name="productionLocation"
                            rules={[requiredRule("Production Location")]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>

                    </Card>
                  </Col>

                  {/* Request & Approval */}
                  <Col xs={24} xl={8}>
                    <Card
                      title={
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <CheckCircleOutlined
                            style={{
                              color: "#634f08",
                              fontSize: 30,
                              marginRight: 12,
                            }}
                          />
                          <span
                            style={{
                              fontSize: 18,
                              fontWeight: 600,
                              color: "#634f08",
                            }}
                          >
                            Target Date
                          </span>
                        </div>
                      }
                      className="section-card"
                      headStyle={{
                        backgroundColor: "#997c159b",
                        color: "#fff",
                      }}
                    >


                      <Row gutter={[12, 12]}>
                        <Col xs={24} sm={8}>
                          <Form.Item
                            label="Design Required Date"
                            name="designRequiredDate"
                            rules={[requiredSelectRule("Design Required Date")]}
                          >
                            <DatePicker
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={8}>
                          <Form.Item
                            label="Fixture Required Date"
                            name="fixtureRequiredDate"
                            rules={[requiredSelectRule("Fixture Required Date")]}
                          >
                            <DatePicker
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={8}>
                          <Form.Item
                            label="Sample Submission Date"
                            name="sampleSubmissionDate"
                            rules={[requiredSelectRule("Sample Submission Date")]}
                          >
                            <DatePicker
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Col>

                  {/* Fixture Summary */}

                  <Col xs={24} xl={6}>
                    <Card
                      title={
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <ToolOutlined
                            style={{
                              color: "#634f08",
                              fontSize: 30,
                              marginRight: 12,
                            }}
                          />
                          <span
                            style={{
                              fontSize: 18,
                              fontWeight: 600,
                              color: "#634f08",
                            }}
                          >
                            Fixture Summary
                          </span>
                        </div>
                      }
                      headStyle={{
                        backgroundColor: "#997c159b",
                        color: "#fff",
                      }}
                      className="section-card"
                    >
                      <Row gutter={[12, 12]}>
                        <Col span={24} sm={8}>
                          <Form.Item shouldUpdate noStyle>
                            {({ getFieldValue }) => {
                              const fixtureSetups = getFieldValue("fixtureSetups") || [];

                              const totalNewFixtures = fixtureSetups.reduce(
                                (sum, item) => sum + (Number(item?.newFixtures) || 0),
                                0
                              );

                              return (
                                <Card className="summary-card new-fixture-card">
                                  <Statistic
                                    title="New Fixtures"
                                    value={totalNewFixtures}
                                  />
                                </Card>
                              );
                            }}
                          </Form.Item>
                        </Col>

                        <Col span={24} sm={8}>
                          <Form.Item shouldUpdate noStyle>
                            {({ getFieldValue }) => {
                              const fixtureSetups = getFieldValue("fixtureSetups") || [];

                              const totalDuplication = fixtureSetups.reduce(
                                (sum, item) => sum + (Number(item?.duplication) || 0),
                                0
                              );

                              return (
                                <Card className="summary-card duplication-card">
                                  <Statistic
                                    title="Duplication"
                                    value={totalDuplication}
                                  />
                                </Card>
                              );
                            }}
                          </Form.Item>
                        </Col>

                        <Col span={24} sm={8}>
                          <Form.Item shouldUpdate noStyle>
                            {({ getFieldValue }) => {
                              const fixtureSetups = getFieldValue("fixtureSetups") || [];

                              const totalNewFixtures = fixtureSetups.reduce(
                                (sum, item) => sum + (Number(item?.newFixtures) || 0),
                                0
                              );

                              const totalDuplication = fixtureSetups.reduce(
                                (sum, item) => sum + (Number(item?.duplication) || 0),
                                0
                              );

                              return (
                                <Card className="summary-card net-card">
                                  <Statistic
                                    title="Total Fixtures"
                                    value={totalNewFixtures + totalDuplication}
                                  />
                                </Card>
                              );
                            }}
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Col>
                </Row>

              </Panel>
            </Collapse>
          </div>



          <Collapse
            defaultActiveKey={["1"]}
            expandIconPosition="end"
            className="custom-collapse"
          >

            <Panel
              header={
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontWeight: 600,
                    fontSize: 16,
                    color: "white",
                  }}
                >
                  <DeploymentUnitOutlined />
                  Fixture Setup
                </div>
              }
              key="0"
            >
              <FixtureSetupTab form={form} />
            </Panel>
          </Collapse>
          <div style={{ marginBottom: 55, marginTop: 10 }}>
            <Button
              type="primary"
              size="large"
              htmlType="submit"
              style={{ backgroundColor: "#997c15", borderColor: "#997c15", color: "#fff" }}
            >
              Submit Request
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default Fixture;
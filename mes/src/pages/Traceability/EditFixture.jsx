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
    message, Radio, Upload
} from "antd";
import {
    DatabaseOutlined,
    TeamOutlined,
    CheckCircleOutlined,
    ToolOutlined,
    PlusOutlined,
    DeleteOutlined,
    ClusterOutlined,
    DeploymentUnitOutlined,
    ArrowLeftOutlined,
    RollbackOutlined,
    BuildOutlined,
    UploadOutlined,
    SettingOutlined,
    ApartmentOutlined,
    FileSearchOutlined,

} from "@ant-design/icons";
import { AgGridReact } from "ag-grid-react";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import FixtureSetupTab from "./FixtureSetup";
import { insertFix, setSetup, updateFixture } from "../../services/api";
import { useNavigate, useLocation } from "react-router-dom";
import dayjs from "dayjs";
const { Option } = Select;

const EditFixture = () => {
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
    console.log(selectedRowData)
    console.log(selectedRowKeys)
    const [requestDetails, setRequestDetails] = useState([]);
    const [setupData, setSetupData] = useState([]);

    const getFixtureSetup = async (id) => {
        try {
            const setup = await setSetup({ id: id });

            console.log(setup.data.setupData);
            console.log(setup.data.requestDetails);

            setSetupData(setup.data.setupData);
            setRequestDetails(setup.data.requestDetails);
        } catch (err) {
            console.error(err);
        }
    };
    //   useEffect(() => {
    //     getFixtureSetup(fixture?.GID)
    //   }, [fixture]);
    useEffect(() => {
        if (!fixture) return;
        getFixtureSetup(fixture?.GID)
        const req = fixture;

        form.setFieldsValue({
            customer: req.Customer,
            partName: req.PartName,
            fixtureOwner: req.FixtureOwner,
            customerPONumber: req.CustomerPONumber,
            volumePerDay: req.VolumePerDay,
            cycleTimePerPart: req.CycleTimePerPart,
            productionTeam: req.ProductionTeam,
            qualityTeam: req.QualityTeam,
            foundryTeam: req.FoundryTeam,
            toolingTeam: req.ToolingTeam,
            sampleLocation: req.SampleLocation,
            productionLocation: req.ProductionLocation,
            designRequiredDate: dayjs(req.DesignRequiredDate),
            fixtureRequiredDate: dayjs(req.FixtureRequiredDate),
            sampleSubmissionDate: dayjs(req.SampleSubmissionDate),
            totalNewFixtures: fixture?.TotalNewFixtures,
            totalDuplication: fixture?.TotalDuplication,
            netFixtures: fixture?.NetFixtures,
            // partDetails: setup.data.requestDetails,
            // fixtureSetups: setup.data.setupData,
        });
    }, [fixture]);

    useEffect(() => {
        if (requestDetails.length > 0) {
            const partDetails = requestDetails.map((item) => ({
                drawingNumberRev: item.DrawingNumberRev,
                calDrgCodeRev: item.CALDrgCodeRev,
                developmentType: item.DevelopmentType,
                material: item.Material,
                castingType: item.CastingType,
                noOfOperation: item.NoOfOperation,
                weightKg: item.WeightKg,
                outerSize: item.OuterSize,
            }));

            form.setFieldsValue({
                partDetails,
            });

            if (fixture?.PrimaryMachine) {
                const index = partDetails.findIndex(
                    (item) => item.calDrgCodeRev === fixture.PrimaryMachine
                );

                if (index !== -1) {
                    // Select checkbox
                    setSelectedRowKeys([index]);

                    // Select row data
                    setSelectedRowData(partDetails[index]);
                }
            }
        }
    }, [requestDetails, fixture]);

    useEffect(() => {
        if (setupData.length > 0) {
            form.setFieldsValue({
                fixtureSetups: setupData.map((item) => ({
                    fixtureID: item.FixtureID,
                    primaryOP: item.PrimaryOP,
                    secondaryOperations: item.SecondaryOperations,
                    fixtureType: item.FixtureType,
                    massProduction: item.MassProduction,
                    newFixtures: item.NewFixtures,
                    duplication: item.Duplication,
                    totalFixtureRequired: item.TotalFixtureRequired,
                    zeroClampOption: item.ZeroClampOption,
                    cycleTime: item.CycleTime,
                    remark: item.Remark,
                    processPPT: item.ProcessPPT,
                    machineType: item.MachineType,
                    hydInputType: item.HydInputType,
                    machineName: item.MachineName,
                    indexerHeadDetails: item.IndexerHeadDetails,
                    indexerTailDetails: item.IndexerTailDetails,
                    refFixtureDetails: item.RefFixtureDetails,
                    optionalDetails: item.OptionalDetails,
                    inputCondition: item.InputCondition,
                    componentLocationDiameter: item.ComponentLocationDiameter,
                    restingArea: item.RestingArea,
                    clampingArea: item.ClampingArea,
                    operationDetails: item.OperationDetails,
                    noOfPartInFixture: item.NoOfPartInFixture,
                    specialTool: item.SpecialTool,
                    toolDrawingPDF: item.ToolDrawingPDF,

                    // Split PalletSize into Length & Width
                    length: item.PalletSize
                        ? item.PalletSize.split("X")[0]?.trim()
                        : "",

                    width: item.PalletSize
                        ? item.PalletSize.split("X")[1]?.trim()
                        : "",
                })),
            });
        }
    }, [setupData, form]);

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

    const handleDelete = (field, remove) => {
        const partDetails = form.getFieldValue("partDetails") || [];

        const rowData = partDetails[field.name];

        console.log("Field:", field);
        console.log("Row Data:", rowData);
        if (fixture?.PrimaryMachine == rowData.calDrgCodeRev) {
            setSelectedRowData([])
        }
        remove(field.name);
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
                    <Input />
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
    const normFile = (e) => {
        if (Array.isArray(e)) {
            return e;
        }
        return e?.fileList || [];
    };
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
            const allValues = form.getFieldsValue(true);
            if (!selectedRowData?.calDrgCodeRev) {
                message.error("Please select a drawing before submitting");
                return;
            }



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
                id: fixture?.Id ?? null,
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
                requestedBy: sessionStorage.getItem('username') || null,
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
            const res = await updateFixture(payload);

            if (res.data.success) {
                console.log("Saved Successfully");
                message.success('Record Updated successfully')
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
            {fixture ?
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
                                                <Option value="CAT">CAT</Option>
                                                <Option value="Ashok Leyland">
                                                    Ashok Leyland
                                                </Option>
                                                <Option value="Cummins">
                                                    Cummins
                                                </Option>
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
                                                    if (selectedRowKeys.includes(record.key) || selectedRowData?.calDrgCodeRev) {
                                                        setSelectedRowKeys([]);
                                                        setSelectedRowData([]); // unselect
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
                                                            onClick={() => handleDelete(field, remove)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    ),
                                                }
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

                                                    <Col xs={24} sm={6}>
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
                                                                            title="Total New Fixtures"
                                                                            value={form.getFieldValue("totalNewFixtures") || totalNewFixtures}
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
                                                                            title="Total Duplication"
                                                                            value={form.getFieldValue("totalDuplication") || totalDuplication}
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
                                                                            title="Net Fixtures"
                                                                            value={form.getFieldValue("netFixtures") || (totalNewFixtures + totalDuplication)}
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



                        {setupData.length > 0 && (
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
                                    <div style={{
                                        marginTop: 10, maxHeight: "700px",
                                        overflowY: "auto",
                                        paddingRight: 8
                                    }} >
                                        <Form.List
                                            name="fixtureSetups"
                                            initialValue={[{}]}
                                        >
                                            {(fields, { add, remove }) => (
                                                <>
                                                    {fields.map((field, index) => (
                                                        <Card
                                                            key={field.key}
                                                            style={{ marginBottom: 20 }}
                                                            title={
                                                                <div
                                                                    style={{
                                                                        display: "flex",
                                                                        justifyContent: "space-between",
                                                                        alignItems: "center",
                                                                    }}
                                                                >
                                                                    <span>Fixture Setup {index + 1}</span>

                                                                    <div style={{ display: "flex", gap: 8 }}>
                                                                        <Button
                                                                            type="primary"
                                                                            style={{ backgroundColor: "#997c15" }}
                                                                            onClick={() => add({})}
                                                                        >
                                                                            Add Setup
                                                                        </Button>

                                                                        {fields.length > 1 && (
                                                                            <Button
                                                                                danger
                                                                                onClick={() => remove(field.name)}
                                                                            >
                                                                                Remove
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            }
                                                        >

                                                            <Row
                                                                gutter={[16, 16]}
                                                                wrap={false}
                                                                style={{
                                                                    overflowX: "auto",
                                                                    paddingBottom: 10,
                                                                }}
                                                            >
                                                                {/* Fixture Information */}
                                                                <Col >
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
                                                                                        color: "green",
                                                                                        fontSize: 30,
                                                                                        marginRight: 12,
                                                                                    }}
                                                                                />
                                                                                <span
                                                                                    style={{
                                                                                        fontSize: 18,
                                                                                        fontWeight: 600,
                                                                                        color: "green",
                                                                                    }}
                                                                                >
                                                                                    Fixture Information
                                                                                </span>
                                                                            </div>
                                                                        }
                                                                        className="section-card"
                                                                        headStyle={{
                                                                            backgroundColor: "lightGreen",
                                                                            color: "#fff",
                                                                        }}
                                                                    >
                                                                        <Row gutter={[12, 12]}>

                                                                            {/* <Col span={12}>
                                                                    <Form.Item label="Fixture ID" name={[field.name, "fixtureID"]} rules={[requiredRule("Fixture Id")]}>
                                                                        <Input />

                                                                    </Form.Item>
                                                                </Col> */}

                                                                            <Col span={12}>
                                                                                <Form.Item label="Primary OP" name={[field.name, "primaryOP"]} rules={[requiredRule("Primary operation")]}>
                                                                                    <Input />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Fixture Type"

                                                                                    rules={[requiredSelectRule("Select the Fixture Type")]}
                                                                                    name={[field.name, "fixtureType"]}
                                                                                >
                                                                                    <Select>
                                                                                        <Option value="Hyd">
                                                                                            Hydraulic
                                                                                        </Option>
                                                                                        <Option value="Mech">
                                                                                            Mechanical
                                                                                        </Option>
                                                                                        <Option value="Hyd/Mech">
                                                                                            Hyd/Mech
                                                                                        </Option>
                                                                                    </Select>
                                                                                </Form.Item>
                                                                            </Col>



                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Mass Production"
                                                                                    initialValue="Yes"
                                                                                    name={[field.name, "massProduction"]}
                                                                                >
                                                                                    <Radio.Group>
                                                                                        <Radio value="Yes">
                                                                                            Yes
                                                                                        </Radio>
                                                                                        <Radio value="No">
                                                                                            No
                                                                                        </Radio>
                                                                                    </Radio.Group>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={8}>
                                                                                <Form.Item
                                                                                    label="New Fixtures"
                                                                                    name={[field.name, "newFixtures"]}
                                                                                    rules={[requiredSelectRule("Select the Fixture")]}
                                                                                >
                                                                                    <InputNumber
                                                                                        style={{ width: "100%" }}
                                                                                        onChange={(value) => {
                                                                                            const duplication =
                                                                                                form.getFieldValue([
                                                                                                    "fixtureSetups",
                                                                                                    field.name,
                                                                                                    "duplication",
                                                                                                ]) || 0;

                                                                                            form.setFieldValue(
                                                                                                ["fixtureSetups", field.name, "totalFixtureRequired"],
                                                                                                (value || 0) + duplication
                                                                                            );
                                                                                        }}
                                                                                    />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={8}>
                                                                                <Form.Item
                                                                                    label="Duplication"
                                                                                    name={[field.name, "duplication"]}
                                                                                    rules={[requiredRule("Select the Duplication")]}
                                                                                >
                                                                                    <InputNumber
                                                                                        style={{ width: "100%" }}
                                                                                        onChange={(value) => {
                                                                                            const newFixtures =
                                                                                                form.getFieldValue([
                                                                                                    "fixtureSetups",
                                                                                                    field.name,
                                                                                                    "newFixtures",
                                                                                                ]) || 0;

                                                                                            form.setFieldValue(
                                                                                                ["fixtureSetups", field.name, "totalFixtureRequired"],
                                                                                                newFixtures + (value || 0)
                                                                                            );
                                                                                        }}
                                                                                    />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={8}>
                                                                                <Form.Item
                                                                                    label="Total Required"
                                                                                    name={[field.name, "totalFixtureRequired"]}
                                                                                >
                                                                                    <InputNumber
                                                                                        disabled
                                                                                        style={{ width: "100%" }}
                                                                                    />
                                                                                </Form.Item>
                                                                            </Col>
                                                                        </Row>
                                                                    </Card>
                                                                </Col>

                                                                {/* Additional Details */}


                                                                {/* Machine Details */}
                                                                <Col >
                                                                    <Card
                                                                        title={
                                                                            <div
                                                                                style={{
                                                                                    display: "flex",
                                                                                    alignItems: "center",
                                                                                }}
                                                                            >
                                                                                <SettingOutlined
                                                                                    style={{
                                                                                        color: "blue",
                                                                                        fontSize: 30,
                                                                                        marginRight: 12,
                                                                                    }}
                                                                                />
                                                                                <span
                                                                                    style={{
                                                                                        fontSize: 18,
                                                                                        fontWeight: 600,
                                                                                        color: "blue",
                                                                                    }}
                                                                                >
                                                                                    Machine Details
                                                                                </span>
                                                                            </div>
                                                                        }
                                                                        className="section-card"
                                                                        headStyle={{
                                                                            backgroundColor: "lightBlue",
                                                                            color: "yellow",
                                                                        }}
                                                                    >
                                                                        <Row gutter={[12, 12]}>
                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Machine Type"
                                                                                    rules={[requiredSelectRule("Select the Machine Type")]}
                                                                                    name={[field.name, "machineType"]}
                                                                                >
                                                                                    <Select>
                                                                                        <Option value="HMC">
                                                                                            HMC
                                                                                        </Option>
                                                                                        <Option value="VMC">
                                                                                            VMC
                                                                                        </Option>
                                                                                        <Option value="INDEX">
                                                                                            Index
                                                                                        </Option>
                                                                                    </Select>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            {/* <Col span={12}>
                                                    <Form.Item
                                                        label="Pallet Size"
                                                        rules={[requiredRule("Pallet size")]}
                                                        name={[field.name, "palletSize"]}
                                                    >
                                                        <Input />
                                                    </Form.Item>
                                                </Col> */}
                                                                            <Col span={6}>
                                                                                <Form.Item
                                                                                    label="Length"
                                                                                    rules={[requiredRule("Length")]}
                                                                                    name={[field.name, "length"]}
                                                                                >
                                                                                    <Input/>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={6}>
                                                                                <Form.Item
                                                                                    label="Width"
                                                                                    rules={[requiredRule("Width")]}
                                                                                    name={[field.name, "width"]}
                                                                                >
                                                                                    <Input />
                                                                                </Form.Item>
                                                                            </Col>


                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Hyd Input Type"
                                                                                    rules={[requiredSelectRule("hydInputType")]}
                                                                                    name={[field.name, "hydInputType"]}
                                                                                >
                                                                                    <Input />

                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Machine Name"
                                                                                    rules={[requiredRule("Machine Name")]}
                                                                                    name={[field.name, "machineName"]}
                                                                                >
                                                                                    <Input/>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item shouldUpdate={(prev, curr) =>
                                                                                    prev.fixtureSetups?.[field.name]?.machineType !==
                                                                                    curr.fixtureSetups?.[field.name]?.machineType
                                                                                }>
                                                                                    {({ getFieldValue }) => {
                                                                                        const machineType = getFieldValue([
                                                                                            "fixtureSetups",
                                                                                            field.name,
                                                                                            "machineType",
                                                                                        ]);

                                                                                        return (
                                                                                            <Form.Item
                                                                                                label="Indexer Head"
                                                                                                name={[field.name, "indexerHeadDetails"]}
                                                                                            >
                                                                                                <Input disabled={machineType !== "INDEX"} />
                                                                                            </Form.Item>
                                                                                        );
                                                                                    }}
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item shouldUpdate={(prev, curr) =>
                                                                                    prev.fixtureSetups?.[field.name]?.machineType !==
                                                                                    curr.fixtureSetups?.[field.name]?.machineType
                                                                                }>
                                                                                    {({ getFieldValue }) => {
                                                                                        const machineType = getFieldValue([
                                                                                            "fixtureSetups",
                                                                                            field.name,
                                                                                            "machineType",
                                                                                        ]);

                                                                                        return (
                                                                                            <Form.Item
                                                                                                label="Indexer Tail"
                                                                                                name={[field.name, "indexerTailDetails"]}
                                                                                            >
                                                                                                <Input disabled={machineType !== "INDEX"} />
                                                                                            </Form.Item>
                                                                                        );
                                                                                    }}
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item >

                                                                                    <Form.Item
                                                                                        label="Ref Fixture"
                                                                                        name={[field.name, "refFixtureDetails"]}
                                                                                    >
                                                                                        <Input/>
                                                                                    </Form.Item>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Optional Details"
                                                                                    name={[field.name, "optionalDetails"]}
                                                                                >
                                                                                    <Input />
                                                                                </Form.Item>
                                                                            </Col>
                                                                        </Row>
                                                                    </Card>
                                                                </Col>

                                                                {/* Input Conditions */}
                                                                <Col>
                                                                    <Card
                                                                        title={
                                                                            <div
                                                                                style={{
                                                                                    display: "flex",
                                                                                    alignItems: "center",
                                                                                }}
                                                                            >
                                                                                <ApartmentOutlined
                                                                                    style={{
                                                                                        color: "purple",
                                                                                        fontSize: 30,
                                                                                        marginRight: 12,
                                                                                    }}
                                                                                />
                                                                                <span
                                                                                    style={{
                                                                                        fontSize: 18,
                                                                                        fontWeight: 600,
                                                                                        color: "purple",
                                                                                    }}
                                                                                >
                                                                                    Input Conditions
                                                                                </span>
                                                                            </div>
                                                                        }
                                                                        className="section-card"
                                                                        headStyle={{
                                                                            backgroundColor: "lightpurple",
                                                                            color: "yellow",
                                                                        }}
                                                                    >
                                                                        <Row gutter={[12, 12]}>
                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Input Condition"
                                                                                    rules={[requiredRule("Condition")]}
                                                                                    name={[field.name, "inputCondition"]}
                                                                                >
                                                                                    <Input/>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Location Diameter"
                                                                                    rules={[requiredRule("Lcation Diameter")]}
                                                                                    name={[field.name, "componentLocationDiameter"]}
                                                                                >
                                                                                    <Input/>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Resting Area"
                                                                                    rules={[requiredRule("Condition")]}
                                                                                    name={[field.name, "restingArea"]}
                                                                                >
                                                                                    <Input />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Clamping Area"
                                                                                    rules={[requiredRule("Clamping Area")]}
                                                                                    name={[field.name, "clampingArea"]}
                                                                                >
                                                                                    <Input />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Operation Details"
                                                                                    rules={[requiredRule("Operation Details")]}
                                                                                    name={[field.name, "operationDetails"]}
                                                                                >
                                                                                    <Input />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Parts In Fixture"
                                                                                    rules={[requiredRule("Parts in Fixture")]}
                                                                                    name={[field.name, "noOfPartInFixture"]}
                                                                                >
                                                                                    <InputNumber
                                                                                        style={{ width: "100%" }}
                                                                                    />
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Special Tool"
                                                                                    rules={[requiredSelectRule("Special Tool")]}
                                                                                    name={[field.name, "specialTool"]}
                                                                                >
                                                                                    <Radio.Group>
                                                                                        <Radio value="Yes">
                                                                                            Yes
                                                                                        </Radio>
                                                                                        <Radio value="No">
                                                                                            No
                                                                                        </Radio>
                                                                                    </Radio.Group>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={12}>
                                                                                <Form.Item
                                                                                    label="Tool Drawing PDF"
                                                                                    // rules={[requiredSelectedFile("Tool Drawing PDF")]}
                                                                                    name={[field.name, "toolDrawingPDF"]}
                                                                                >
                                                                                    <Upload>
                                                                                        <Button
                                                                                            icon={<UploadOutlined />}
                                                                                            block
                                                                                        >
                                                                                            Upload PDF
                                                                                        </Button>
                                                                                    </Upload>
                                                                                </Form.Item>
                                                                            </Col>
                                                                        </Row>
                                                                    </Card>
                                                                </Col>

                                                                <Col>
                                                                    <Card
                                                                        title={
                                                                            <div
                                                                                style={{
                                                                                    display: "flex",
                                                                                    alignItems: "center",
                                                                                }}
                                                                            >
                                                                                <FileSearchOutlined
                                                                                    style={{
                                                                                        color: "orange",
                                                                                        fontSize: 30,
                                                                                        marginRight: 12,
                                                                                    }}
                                                                                />
                                                                                <span
                                                                                    style={{
                                                                                        fontSize: 18,
                                                                                        fontWeight: 600,
                                                                                        color: "orange",
                                                                                    }}
                                                                                >
                                                                                    Additional Details
                                                                                </span>
                                                                            </div>
                                                                        }
                                                                        className="section-card"
                                                                        headStyle={{
                                                                            backgroundColor: "lightYellow",
                                                                            color: "yellow",
                                                                        }}
                                                                    >
                                                                        <Row gutter={[12, 12]}>
                                                                            <Col span={24}>
                                                                                <Form.Item
                                                                                    label="Zero Clamp Option"
                                                                                    name={[field.name, "zeroClampOption"]}
                                                                                >
                                                                                    <Radio.Group>
                                                                                        <Radio value="Yes">
                                                                                            Yes
                                                                                        </Radio>
                                                                                        <Radio value="No">
                                                                                            No
                                                                                        </Radio>
                                                                                    </Radio.Group>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={24}>
                                                                                <Form.Item
                                                                                    label="Cycle Time"
                                                                                    name={[field.name, "cycleTime"],
                                                                                    {
                                                                                        pattern: /^\d+$/,
                                                                                        message: "Only numbers are allowed",
                                                                                    }
                                                                                    }
                                                                                >
                                                                                    <Input/>

                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={24}>
                                                                                <Form.Item
                                                                                    label="Remark"
                                                                                    name={[field.name, "remark"]}
                                                                                >
                                                                                    <Input.TextArea rows={1}/>
                                                                                </Form.Item>
                                                                            </Col>

                                                                            <Col span={24}>
                                                                                <Form.Item
                                                                                    label="Process PPT"
                                                                                    name={[field.name, "processPPT"]}
                                                                                    valuePropName="fileList"
                                                                                    getValueFromEvent={normFile}
                                                                                // rules={[
                                                                                //     {
                                                                                //         required: true,
                                                                                //         message: "Please attach Process PPT",
                                                                                //     },
                                                                                // ]}
                                                                                >
                                                                                    <Upload
                                                                                        beforeUpload={() => false}
                                                                                        maxCount={1}
                                                                                        accept=".ppt,.pptx"
                                                                                    >
                                                                                        <Button icon={<UploadOutlined />} block>
                                                                                            Upload PPT
                                                                                        </Button>
                                                                                    </Upload>
                                                                                </Form.Item>
                                                                            </Col>
                                                                        </Row>
                                                                    </Card>
                                                                </Col>


                                                            </Row>

                                                        </Card>
                                                    ))}
                                                </>
                                            )}
                                        </Form.List>
                                    </div>
                                </Panel>
                            </Collapse>
                        )}
                        <div style={{ marginBottom: 55, marginTop: 10 }}>
                            <Button
                                type="primary"
                                size="large"
                                htmlType="submit"
                                style={{ backgroundColor: "#997c15", borderColor: "#997c15", color: "#fff" }}
                            >
                                Update Request
                            </Button>
                        </div>
                    </Form>
                </div> : navigate('/mes/enquiry')
            }
        </div>
    );
};

export default EditFixture;
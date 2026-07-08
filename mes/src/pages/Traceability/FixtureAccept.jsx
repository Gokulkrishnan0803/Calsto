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
    message,
    Radio,
    Upload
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
    RollbackOutlined,
    UploadOutlined,
    SettingOutlined,
    ApartmentOutlined,
    FileSearchOutlined
} from "@ant-design/icons";
import { AgGridReact } from "ag-grid-react";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import FixtureSetupTab from "./FixtureSetup";
import { insertFix, setSetup, updateFix, updateFixId } from "../../services/api";
import { useNavigate, useLocation } from "react-router-dom";

const { Option } = Select;

const FixtureAccept = () => {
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
    const [setupData, setSetupData] = useState([]);
    const [requestDetails, setRequestDetails] = useState([]);
    console.log("requestDetails", requestDetails);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);

    const [selectedRowData, setSelectedRowData] = useState(null);
    console.log(selectedRowData)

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
        if (fixture) {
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
                designRequiredDate: req.DesignRequiredDate,
                fixtureRequiredDate: req.FixtureRequiredDate,
                sampleSubmissionDate: req.SampleSubmissionDate,
                totalNewFixtures: fixture?.TotalNewFixtures,
                totalDuplication: fixture?.TotalDuplication,
                netFixtures: fixture?.NetFixtures,
                // partDetails: setup.data.requestDetails,
                // fixtureSetups: setup.data.setupData,
            });
        }
    }, [fixture]);

    useEffect(() => {
        if (requestDetails.length > 0) {
            form.setFieldsValue({
                partDetails: requestDetails.map((item) => ({
                    drawingNumberRev: item.DrawingNumberRev,
                    calDrgCodeRev: item.CALDrgCodeRev,
                    developmentType: item.DevelopmentType,
                    material: item.Material,
                    castingType: item.CastingType,
                    noOfOperation: item.NoOfOperation,
                    weightKg: item.WeightKg,
                    outerSize: item.OuterSize,
                })),
            });
        }
    }, [requestDetails]);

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
useEffect(() => {
    if (!fixture) {
        navigate("/mes/enquiry", { replace: true });
    }
}, [fixture, navigate]);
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

                    style={{ marginBottom: 0 }}
                >
                    <Input readOnly={true} />
                </Form.Item>
            ),
        },

        {
            title: "CAL Drg Code - Rev",
            render: (_, field) => (
                <Form.Item
                    name={[field.name, "calDrgCodeRev"]}

                    style={{ marginBottom: 0 }}
                >
                    <Input readOnly={true} />
                </Form.Item>
            ),
        },

        {
            title: "Development Type",
            render: (_, field) => (
                <Form.Item
                    name={[field.name, "developmentType"]}

                    style={{ marginBottom: 0 }}
                >
                    <Input readOnly={true} />
                </Form.Item>
            ),
        },

        {
            title: "Material",
            width: 150,
            render: (_, field) => (
                <Form.Item
                    name={[field.name, "material"]}

                    style={{ marginBottom: 0 }}
                >
                    <Input readOnly={true} />
                </Form.Item>
            ),
        },

        {
            title: "Casting Type",
            width: 140,
            render: (_, field) => (
                <Form.Item
                    name={[field.name, "castingType"]}

                    style={{ marginBottom: 0 }}
                >
                    <Input readOnly={true} />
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
                        <Input readOnly={true} />
                    </Form.Item>

                    <Form.Item
                        name={[field.name, "weightKg"]}

                        style={{ marginBottom: 0 }}
                    >
                        <Input readOnly={true} />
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

                    style={{ marginBottom: 0 }}
                >
                    <Input readOnly={true} />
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

    const handleSubmit = async () => {
        try {
            const res = await updateFix({
                id: fixture.GID,
                status: "Raised",
            });

            if (res.data.success) {
                message.success("Fixture Accepted Successfully");
            navigate("/mes/enquiry");
            } else {
                message.error(res.data.message);
            }
        } catch (error) {
            console.log(error);
            message.error("Failed to accept fixture");
        }
    };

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

    //     const handleAccept = (id,status) => {
    //         try{
    // const res = updateFixId({id:id,status:status});
    // console.log("res",res.data)
    //         }catch(error){
    //             console.log("ERROR:", error);
    //         }
    //     }
    const handleBack = () => {
        navigate(-1);
    }

    return (
        <div style={{

            marginTop: 64
        }}>
            {fixture ? (
                <div style={{ padding: 5 }}>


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
                                            <Input readOnly={true} />
                                            {/* <Select placeholder="Select Customer" readOnly={true}>
                                            <Option value="CAT">CAT</Option>
                                            <Option value="Ashok Leyland">
                                                Ashok Leyland
                                            </Option>
                                            <Option value="Cummins">
                                                Cummins
                                            </Option>
                                        </Select> */}
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} md={6}>
                                        <Form.Item
                                            label="Part Name"
                                            name="partName"
                                        >
                                            <Input readOnly={true} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} md={3}>
                                        <Form.Item
                                            label="Fixture Owner"
                                            name="fixtureOwner"
                                        >
                                            <Input readOnly={true} />

                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} md={3}>
                                        <Form.Item
                                            label="Customer PO Number"
                                            name="customerPONumber"
                                        >
                                            <Input readOnly={true} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} md={3}>
                                        <Form.Item
                                            label="Volume / Day"
                                            name="volumePerDay"

                                        >
                                            <Input readOnly={true} />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} md={3}>
                                        <Form.Item
                                            label="Cycle Time (min/Part)"
                                            name="cycleTimePerPart"

                                        >
                                            <Input readOnly={true} />
                                        </Form.Item>
                                    </Col>

                                </Row>
                            </Card>
                        </div>



                        {requestDetails.length > 0 && (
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

                                            headStyle={{
                                                backgroundColor: "#997c159b",
                                                color: "#fff",
                                            }}
                                        >
                                            <Table
                                                rowKey="key"
                                                dataSource={fields}
                                                pagination={false}
                                                columns={columns}
                                            />
                                        </Card>
                                    )}
                                </Form.List>

                            </div>
                        )}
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
                                    <Card>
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
                                                                Development TeamInformation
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
                                                                <Select />
                                                            </Form.Item>
                                                        </Col>
                                                        <Col xs={24} md={6}>
                                                            <Form.Item
                                                                label="Tooling Team"
                                                                name="toolingTeam"
                                                                initialValue={null}
                                                            >
                                                                <Select />
                                                            </Form.Item>
                                                        </Col>

                                                        <Col xs={24} sm={6}>
                                                            {/* <Col xs={24} md={6}> */}
                                                            <Form.Item
                                                                label="Foundry Team"
                                                                name="foundryTeam"
                                                                initialValue={null}
                                                            >
                                                                <Select />
                                                            </Form.Item>
                                                            {/* </Col> */}
                                                        </Col>
                                                        <Col xs={24} sm={6}>
                                                            <Form.Item
                                                                label="Quality Team"
                                                                name="qualityTeam"
                                                                initialValue={null}
                                                            >
                                                                <Select />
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
                                                                <Input readOnly={true} />
                                                                {/* <DatePicker
                                                                style={{ width: "100%" }}
                                                            /> */}
                                                            </Form.Item>
                                                        </Col>

                                                        <Col xs={24} sm={8}>
                                                            <Form.Item
                                                                label="Fixture Required Date"
                                                                name="fixtureRequiredDate"
                                                                rules={[requiredSelectRule("Fixture Required Date")]}
                                                            >
                                                                <Input readOnly={true} />
                                                                {/* <DatePicker
                                                                style={{ width: "100%" }}
                                                            /> */}
                                                            </Form.Item>
                                                        </Col>

                                                        <Col xs={24} sm={8}>
                                                            <Form.Item
                                                                label="Sample Submission Date"
                                                                name="sampleSubmissionDate"
                                                                rules={[requiredSelectRule("Sample Submission Date")]}
                                                            >
                                                                <Input readOnly={true} />
                                                                {/* <DatePicker
                                                                style={{ width: "100%" }}
                                                            /> */}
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
                                                                                value={form.getFieldValue("totalNewFixtures") || 0}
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
                                                                                value={form.getFieldValue("totalDuplication") || 0}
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
                                                                                value={form.getFieldValue("netFixtures") || 0}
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
                                    </Card>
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
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Op2, Op3"
                                                                                name={[field.name, "secondaryOperations"]}
                                                                            >
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Fixture Type"

                                                                                rules={[requiredSelectRule("Select the Fixture Type")]}
                                                                                name={[field.name, "fixtureType"]}
                                                                            >
                                                                                <Input readOnly={true} />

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
                                                                                <Input readOnly={true} value={form.getFieldValue("TotalNewFixtures") || 0} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={8}>
                                                                            <Form.Item
                                                                                label="Duplication"
                                                                                name={[field.name, "duplication"]}
                                                                                rules={[requiredRule("Select the Duplication")]}
                                                                            >
                                                                                <Input readOnly={true} value={form.getFieldValue("totalDuplication") || 0} />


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
                                                                                    value={form.getFieldValue("netFixtures") || 0}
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
                                                                                <Input readOnly={true} />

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
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={6}>
                                                                            <Form.Item
                                                                                label="Width"
                                                                                rules={[requiredRule("Width")]}
                                                                                name={[field.name, "width"]}
                                                                            >
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>


                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Hyd Input Type"
                                                                                rules={[requiredSelectRule("hydInputType")]}
                                                                                name={[field.name, "hydInputType"]}
                                                                            >
                                                                                <Input readOnly={true} />

                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Machine Name"
                                                                                rules={[requiredRule("Machine Name")]}
                                                                                name={[field.name, "machineName"]}
                                                                            >
                                                                                <Input readOnly={true} />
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
                                                                                            <Input disabled={machineType !== "INDEX"} readOnly={true} />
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
                                                                                    <Input readOnly={true} />
                                                                                </Form.Item>
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Optional Details"
                                                                                name={[field.name, "optionalDetails"]}
                                                                            >
                                                                                <Input readOnly={true} />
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
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Location Diameter"
                                                                                rules={[requiredRule("Lcation Diameter")]}
                                                                                name={[field.name, "componentLocationDiameter"]}
                                                                            >
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Resting Area"
                                                                                rules={[requiredRule("Condition")]}
                                                                                name={[field.name, "restingArea"]}
                                                                            >
                                                                                <Input readOnly={true} />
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
                                                                                <Input readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={12}>
                                                                            <Form.Item
                                                                                label="Parts In Fixture"
                                                                                rules={[requiredRule("Parts in Fixture")]}
                                                                                name={[field.name, "noOfPartInFixture"]}
                                                                            >
                                                                                <Input readOnly={true} />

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
                                                                                rules={[requiredSelectedFile("Tool Drawing PDF")]}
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
                                                                                <Input readOnly={true} />

                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={24}>
                                                                            <Form.Item
                                                                                label="Remark"
                                                                                name={[field.name, "remark"]}
                                                                            >
                                                                                <Input.TextArea rows={1} readOnly={true} />
                                                                            </Form.Item>
                                                                        </Col>

                                                                        <Col span={24}>
                                                                            <Form.Item
                                                                                label="Process PPT"
                                                                                name={[field.name, "processPPT"]}
                                                                                valuePropName="fileList"
                                                                                // getValueFromEvent={normFile}
                                                                                rules={[
                                                                                    {
                                                                                        required: true,
                                                                                        message: "Please attach Process PPT",
                                                                                    },
                                                                                ]}
                                                                            >
                                                                                <Upload
                                                                                    beforeUpload={() => false} // prevent auto upload
                                                                                    maxCount={1}
                                                                                >
                                                                                    <Button
                                                                                        icon={<UploadOutlined />}
                                                                                        block
                                                                                    >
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
                                </Panel>
                            </Collapse>
                        )}
                        <div style={{ marginBottom: 55, marginTop: 10 }}>
                            <Button
                                type="primary"
                                size="large"
                                htmlType="submit"
                                style={{ backgroundColor: "#997c15", borderColor: "#997c15", color: "#fff" }}
                            // onClick={()=>handleAccept(fixture.GID,'Accepted')}
                            >
                                Accept
                            </Button>
                        </div>
                    </Form>
                </div>):  navigate('/mes/enquiry')}
        </div>
    );
};

export default FixtureAccept;
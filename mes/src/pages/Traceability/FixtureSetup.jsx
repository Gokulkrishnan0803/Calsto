import React, { useEffect, useState } from "react";
import {
    Card,
    Form,
    Row,
    Col,
    Input,
    Select,
    Radio,
    InputNumber,
    Upload,
    Button,
    Collapse,
    Panel
} from "antd";

import {
    BuildOutlined,
    UploadOutlined,
    TeamOutlined,
    ToolOutlined,
    SettingOutlined,
    ApartmentOutlined,
    FileSearchOutlined,
    DeploymentUnitOutlined
} from "@ant-design/icons";
import { getMachine } from "../../services/api";

const { Option } = Select;

export default function FixtureSetupTab({
    form,
}) {
    const [setups, setSetups] = useState([
        { id: 1 }
    ]);
    const [machine, setMachine] = useState([])

    const addSetup = () => {
        setSetups([
            ...setups,
            {
                id: Date.now(),
            },
        ]);
    };

    const removeSetup = (id) => {
        setSetups(setups.filter((x) => x.id !== id));
    };

    const handleSubmit = async (values) => {
        try {
            console.log(values)
        } catch (err) {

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

    const normFile = (e) => {
        console.log("Upload Event:", e);
        return e?.fileList;
    };

    const machineRes = async () => {
        try {
            const res = await getMachine();
            console.log(res.data)
            setMachine(res.data.message)
        } catch (err) {

        }
    }

    useEffect(() => {
       
            machineRes();
        
    }, [])

    return (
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
                                                    <Form.Item
                                                        label="Primary OP"
                                                        name={[field.name, "primaryOP"]}
                                                        rules={[
                                                            {
                                                                required: true,
                                                                message: "Please enter Primary OP",
                                                            },
                                                            {
                                                                pattern: /^\d+$/,
                                                                message: "Only numbers are allowed",
                                                            },
                                                        ]}
                                                    >
                                                        <Input />
                                                    </Form.Item>
                                                </Col>

                                                <Col span={12}>
                                                    <Form.Item
                                                        label="Op2, Op3"
                                                        name={[field.name, "secondaryOperations"]}
                                                    >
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
                                                            {machine?.map((item) => (
                                                                <Option key={item.MachineId} value={item.Name}>
                                                                    {item.Name}
                                                                </Option>
                                                            ))}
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
                                                        rules={[
                                                            {
                                                                required: true,
                                                                message: "Please enter length",
                                                            },
                                                            {
                                                                pattern: /^\d+$/,
                                                                message: "Only numbers are allowed",
                                                            },
                                                        ]}
                                                        name={[field.name, "length"]}
                                                    >
                                                        <Input />
                                                    </Form.Item>
                                                </Col>

                                                <Col span={6}>
                                                    <Form.Item
                                                        label="Width"
                                                        rules={[
                                                            {
                                                                required: true,
                                                                message: "Please enter width",
                                                            },
                                                            {
                                                                pattern: /^\d+$/,
                                                                message: "Only numbers are allowed",
                                                            },
                                                        ]}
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
                                                        <Select>
                                                            <Option value="TPH">
                                                                TPH
                                                            </Option>
                                                            <Option value="CPH">
                                                                CPH
                                                            </Option>
                                                        </Select>
                                                    </Form.Item>
                                                </Col>

                                                <Col span={12}>
                                                    <Form.Item
                                                        label="Machine Name"
                                                        rules={[requiredRule("Machine Name")]}
                                                        name={[field.name, "machineName"]}
                                                    >
                                                        <Input />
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

                                                    <Form.Item
                                                        label="Ref Fixture"
                                                        name={[field.name, "refFixtureDetails"]}
                                                    >
                                                        <Input />
                                                    </Form.Item>

                                                </Col>

                                                <Col span={12}>
                                                    <Form.Item
                                                        label="Optional Details"
                                                        name={[field.name, "optionalDetails"]}
                                                    >
                                                        <Input.TextArea rows={1} />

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
                                                        <Input />
                                                    </Form.Item>
                                                </Col>

                                                <Col span={12}>
                                                    <Form.Item
                                                        label="Location Diameter"
                                                        rules={[requiredRule("Lcation Diameter")]}
                                                        name={[field.name, "componentLocationDiameter"]}
                                                    >
                                                        <Input />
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
                                                        name={[field.name, "cycleTime"]}
                                                        rules={[
                                                            {
                                                                pattern: /^\d+(\.\d{1,2})?$/,
                                                                message: "Enter a valid number (up to 2 decimal places)",
                                                            },
                                                        ]}
                                                    >
                                                        <Input placeholder="e.g. 10 or 10.25" />
                                                    </Form.Item>
                                                </Col>

                                                <Col span={24}>
                                                    <Form.Item
                                                        label="Remark"
                                                        name={[field.name, "remark"]}
                                                    >
                                                        <Input.TextArea rows={1} />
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

        </div>
    );
}
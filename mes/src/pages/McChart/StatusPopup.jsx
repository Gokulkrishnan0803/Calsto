import { Modal, Form, Flex, Cascader, DatePicker, Button, Select } from "antd";
import { useEffect, useState } from "react";
import dayjs from "dayjs";

export default function StatusPopup({ open, onClose, initail_data, selectedMachineId }) {
    const [form] = Form.useForm();
    const [isCustom, setIsCustom] = useState(false);

    const DateRangeList = [
        { value: "today", label: "Today" },
        { value: "this_week", label: "This Week" },
        { value: "this_month", label: "This Month" },
        { value: "last_month", label: "Last Month" },
        { value: "last_2_months", label: "Last 2 Months" },
        { value: "last_3_months", label: "Last 3 Months" },
        { value: "this_year", label: "This Year" },
        { value: "last_year", label: "Last Year" },
        { value: "custom", label: "Custom Date" },
    ];

    const StatusList = [
        { value: "Running", label: "Running" },
        { value: "Loading", label: "Loading" },
        { value: "Idle", label: "Idle" },
        { value: "Disconnected", label: "Disconnected" },
        { value: "Manual", label: "Manual" },
        { value: "Error", label: "Error" },
    ];

    const handleDateFilterChange = (_, selectedOptions) => {
        const selected = selectedOptions?.[0]?.value;
        setIsCustom(selected === "custom");

        // Reset dates
        form.setFieldsValue({ from_date: null, to_date: null });

        switch (selected) {
            case "today":
                form.setFieldsValue({
                    from_date: dayjs(),
                    to_date: dayjs(),
                });
                break;
            case "this_week":
                form.setFieldsValue({
                    from_date: dayjs().startOf("week"),
                    to_date: dayjs().endOf("week"),
                });
                break;
            case "this_month":
                form.setFieldsValue({
                    from_date: dayjs().startOf("month"),
                    to_date: dayjs().endOf("month"),
                });
                break;
            case "last_month":
                form.setFieldsValue({
                    from_date: dayjs().subtract(1, "month").startOf("month"),
                    to_date: dayjs().subtract(1, "month").endOf("month"),
                });
                break;
            case "last_2_months":
                form.setFieldsValue({
                    from_date: dayjs().subtract(1, "month").startOf("month"),
                    to_date: dayjs().endOf("month"),
                });
                break;
            case "last_3_months":
                form.setFieldsValue({
                    from_date: dayjs().subtract(3, "month").startOf("month"),
                    to_date: dayjs().endOf("month"),
                });
                break;
            case "this_year":
                form.setFieldsValue({
                    from_date: dayjs().startOf("year"),
                    to_date: dayjs().endOf("year"),
                });
                break;

            case "last_year":
                form.setFieldsValue({
                    from_date: dayjs().subtract(1, "year").startOf("year"),
                    to_date: dayjs().subtract(1, "year").endOf("year"),
                });
                break;
            default:
                break;
        }
    };


    return (
        <Modal
            title="Filters"
            open={open}
            onCancel={() => onClose(null)}
            footer={null}
            centered
        // width="50vw"
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={{
                    date_range: initail_data ? [initail_data] : null,
                    // chart_type: ["line"],
                    // from_date: dayjs(),
                    // to_date: dayjs(),
                }}
            >
                <Flex vertical align="center" justify="center">

                    <Flex vertical style={{ width: "100%" }}>

                        <Form.Item name="Status" label="Status"
                            rules={[{ required: true, message: 'Status is required' },]}
                        >
                            <Cascader
                                options={StatusList}
                                onChange={(value)=>form.setFieldValue(value)}
                                showSearch
                                style={{ width: "100%" }}
                                placeholder="Select Status"
                            />
                        </Form.Item>

                        {/* Date Range */}
                        <Form.Item name="date_range" label="Date Range"
                            rules={[{ required: true, message: 'Date range is required' },]}
                        >
                            <Cascader
                                options={DateRangeList}
                                onChange={handleDateFilterChange}
                                showSearch
                                style={{ width: "100%" }}
                                placeholder="Select date range"
                            />
                        </Form.Item>

                        {/* Custom From Date */}
                        {isCustom && (
                            <Form.Item
                                name="from_date"
                                label="From Date"
                                rules={[{ required: true, message: 'From date is required' },]}
                            >
                                <DatePicker style={{ width: "100%" }} format="DD-MM-YYYY"
                                    onChange={(value) => {

                                        form.setFieldsValue({ to_date: null });

                                    }}
                                />
                            </Form.Item>
                        )}

                        {/* Custom To Date */}
                        {isCustom && (
                            <Form.Item
                                name="to_date"
                                label="To Date"
                                dependencies={["from_date"]}
                                rules={[
                                    { required: true, message: 'To date is required' },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            const from = getFieldValue("from_date");
                                            if (!value || !from) return Promise.resolve();
                                            if (value.isBefore(from)) {
                                                return Promise.reject(
                                                    new Error("To Date must be greater than or equal to From Date")
                                                );
                                            }
                                            return Promise.resolve();
                                        },
                                    }),
                                ]}
                            >
                                <DatePicker
                                    style={{ width: "100%" }}
                                    format="DD-MM-YYYY"

                                />
                            </Form.Item>

                        )}
                    </Flex>

                    <Form.Item>
                        <Flex gap="small" style={{ width: "100%", justifyContent: "center" }}>
                            <Button htmlType="reset"
                                onClick={() => {
                                    setIsCustom(false);
                                }}
                            >
                                reset
                            </Button>

                            <Button type="primary"
                                onClick={async () => {

                                    try {
                                        await form.validateFields();

                                        onClose({
                                            Status: form.getFieldValue("Status") || null,
                                            from_date: form.getFieldValue("from_date")
                                                ? form.getFieldValue("from_date").format("DD-MM-YYYY")
                                                : null,
                                            to_date: form.getFieldValue("to_date")
                                                ? form.getFieldValue("to_date").format("DD-MM-YYYY")
                                                : null,
                                        });
                                    } catch (err) {
                                        console.log(err)
                                    }

                                }}
                            >
                                Apply Filter
                            </Button>
                        </Flex>

                    </Form.Item>
                </Flex>
            </Form>
        </Modal>
    );
}

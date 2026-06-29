import { Button, Modal, Form, Typography, message, Cascader, Divider, Space, Card } from "antd";
import { useEffect, useState } from "react";
import { GetAllCompany, SwitchCompany } from "../service/api";

const { Text, Title } = Typography;

export default function CompanyConfigPopup({ open, onClose }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [CompanyList, setCompanyList] = useState([]);
    const [DepartmentList, setDepartmentList] = useState([]);
    const [user, setUser] = useState({});

    // Fetch company data
    const fetchCompanies = () => {
        GetAllCompany()
            .then(res => {
                const result = res.data?.data?.[0] || {};
                setUser(result);
                setCompanyList(result?.company || []);
            })
            .catch(() => {
                message.error("Error fetching companies");
            });
    };

    useEffect(() => {
        fetchCompanies();
    }, [open]);

    //  auto assign current comany values
    useEffect(() => {
        if (user && CompanyList.length) {
            const currentCompany = CompanyList?.find(c => c.id === user?.current_company_id);
            const currentDepartment = currentCompany?.department?.find(d => d.id === user?.current_department_id);
            sessionStorage.setItem('current_company', currentCompany?.company_name || '');
            sessionStorage.setItem('current_department', currentDepartment?.dept_name || '');
            sessionStorage.setItem('current_company_id', currentCompany?.id || '');
            sessionStorage.setItem('current_department_id', currentDepartment?.id || '');
            sessionStorage.setItem('current_unit',currentCompany?.company_code || '');
            sessionStorage.setItem('current_address',currentCompany?.address || '');

            form.setFieldsValue({
                company_id: currentCompany ? currentCompany?.id : null,
                department_id: currentDepartment ? currentDepartment?.id : null,
            });

            // Set department list for cascader
            setDepartmentList(currentCompany?.department || []);
        }
    }, [user, CompanyList, form, open]);

    useEffect(() => {
        const successMessage = sessionStorage.getItem("switch_success_message");

        if (successMessage) {
            message.success(successMessage);
            sessionStorage.removeItem("switch_success_message");
        }
    }, []);


    const handleSubmit = async (values) => {
        setLoading(true);

        const payload = {
            user_id: user?.id,
            company_id: typeof values?.company_id == "object" ? values?.company_id?.[0] : values?.company_id,
            department_id: typeof values?.department_id == "object" ? values?.department_id?.[0] : values?.department_id,
        }
        SwitchCompany(payload).then(res => {
            onClose();
            form.resetFields();
            sessionStorage.setItem(
                "switch_success_message",
                res.data.message || "Switched successfully"
            );


            setTimeout(() => {
                window.location.reload();
                sessionStorage.removeItem('current_company');
                sessionStorage.removeItem('current_department');

            }, 1000);

        }).catch(err => {
            message.error(err.response?.data?.message || "Error in switching company");
        }).finally(() => {
            setLoading(false);
        })

    };

    return (
        <Modal
            title="Switch Line"
            open={open}
            onCancel={() => {
                onClose();
                form.resetFields();
                setDepartmentList([]);
            }}
            footer={null}
            centered
            width={650}
        >
            <Space direction="vertical" size="small" style={{ width: "100%" }}>
                {/* User Info Section */}
                <Card bordered={false} title={
                    <Title level={5}>User Information</Title>
                } style={{ background: "#f5f7fa", borderRadius: 10 }}>

                    <Space direction="vertical" size="small">
                        <div>
                            <Text strong>Full Name: </Text>
                            <Text>{user?.first_name} {user?.last_name}</Text>
                        </div>

                        <div>
                            <Text strong>Username: </Text>
                            <Text>{user?.username || "-"}</Text>
                        </div>

                        <div>
                            <Text strong>Current Line: </Text>
                            <Text>
                                {user?.current_company_id
                                    ? (() => {
                                        const company = CompanyList?.find(c => c.id === user.current_company_id);
                                        return company ? `${company.company_code} - ${company.company_name}` : "-";
                                    })()
                                    : "-"}
                            </Text>
                        </div>

                        {/* <div>
                            <Text strong>Current Department: </Text>
                            <Text>
                                {user?.current_department_id
                                    ? (() => {
                                        const company = CompanyList?.find(c => c.id === user.current_company_id);
                                        const department = company?.department?.find(d => d.id === user.current_department_id);
                                        return department ? `${department.dept_code} - ${department.dept_name}` : "-";
                                    })()
                                    : "-"}
                            </Text>
                        </div> */}
                    </Space>
                </Card>

                <Divider />

                {/* Form Section */}
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        name="company_id"
                        label="Select Line"
                        rules={[{ required: true, message: "Line is required" }]}
                    >
                        <Cascader
                            options={CompanyList?.map((o) => ({
                                value: o.id,
                                label: `${o.company_code} - ${o.company_name}`,
                                ...o,
                            }))}
                            showSearch
                            placeholder="Select line"
                            style={{ width: "100%" }}
                            onChange={(_, selectedOptions) => {
                                const selectedCompany = selectedOptions?.[0];
                                setDepartmentList(selectedCompany?.department || []);
                                form.setFieldsValue({ department_id: null }); // reset department
                            }}
                        />
                    </Form.Item>

                    {/* <Form.Item
                        name="department_id"
                        label="Select Department"
                    >
                        <Cascader
                            options={DepartmentList?.map((o) => ({
                                value: o.id,
                                label: `${o.dept_code} - ${o.dept_name}`,
                                ...o,
                            }))}
                            disabled={!DepartmentList?.length}
                            showSearch
                            placeholder="Select department"
                            style={{ width: "100%" }}
                        />
                    </Form.Item> */}

                    <Form.Item style={{ textAlign: 'center' }}>

                        <Button
                            style={{ marginRight: 8 }}
                            onClick={() => {
                                onClose();
                                form.resetFields();
                                setDepartmentList([]);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Submit
                        </Button>

                    </Form.Item>
                </Form>
            </Space>
        </Modal>
    );
}

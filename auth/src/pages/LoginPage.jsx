
import { useState } from "react"
import { Form, Input, Button, Card, Typography, message } from "antd"
import { UserOutlined, LockOutlined } from "@ant-design/icons"
// import Logo from '../../public/images/craftman_storage_system.png'
import Logo from '../../public/images/craftsman_automation.png'

// service
import { Login } from '../services/api';

const { Title } = Typography

export default function LoginPage({ navigate }) {


  const [loading, setLoading] = useState(false)

  // const onFinish = async (values) => {
  //   setLoading(true);

  //   try {
  //     if (
  //       (values.email === "Admin" || values.email === "Design") &&
  //       values.password === "Admin@321"
  //     ) {

  //       const user = {
  //         id: values.email === "Admin" ? 1 : 2,
  //         username: values.email,
  //         email:
  //           values.email === "Admin"
  //             ? "admin@ca.com"
  //             : "design@ca.com",
  //         first_name: values.email,
  //         last_name: "User",
  //         role: values.email,
  //         current_company_id: 1,
  //         current_department_id: 1,
  //       };

  //       const token = "hardcoded-admin-token-123456";

  //       sessionStorage.setItem("access-token", token);

  //       Object.keys(user).forEach((key) => {
  //         sessionStorage.setItem(key, user[key]);
  //       });

  //       sessionStorage.setItem("user_id", user.id);

  //       message.success("Login successful!");

  //       navigate("/mes/projects", { replace: true });

  //     } else {
  //       message.error("Invalid username or password");
  //     }

  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const onFinish = async (values) => {
    setLoading(true);

    try {
      const users = {
        Admin: {
          password: "Admin@321",
          id: 1,
          username: "Admin",
          email: "admin@ca.com",
          first_name: "Admin",
          last_name: "User",
          role: "Admin",
          current_company_id: 1,
          current_department_id: 1,
        },

        Design: {
          password: "Design@321",
          id: 2,
          username: "Design",
          email: "design@ca.com",
          first_name: "Design",
          last_name: "User",
          role: "level1",
          current_company_id: 1,
          current_department_id: 2,
        },

        User: {
          password: "User@321",
          id: 3,
          username: "User",
          email: "user@ca.com",
          first_name: "User",
          last_name: "User",
          role: "level2",
          current_company_id: 1,
          current_department_id: 3,
        },

         User: {
          password: "User@321",
          id: 4,
          username: "User1",
          email: "user@ca.com",
          first_name: "User",
          last_name: "User",
          role: "level3",
          current_company_id: 1,
          current_department_id: 3,
        },
      };

      const user = users[values.email];

      if (user && user.password === values.password) {
        const token = `token-${user.role}`;

        sessionStorage.setItem("access-token", token);

        Object.keys(user).forEach((key) => {
          if (key !== "password") {
            sessionStorage.setItem(key, user[key]);
          }
        });

        sessionStorage.setItem("user_id", user.id);

        message.success("Login successful!");
        navigate("/mes/projects", { replace: true });

      } else {
        message.error("Invalid username or password");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: '85vh',
        padding: "20px",
        margin: 'auto'

      }}
    >

      <Card
        style={{
          width: "100%",
          maxWidth: "400px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          borderRadius: "8px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "12px" }}>
          <img
            src={Logo}
            alt="Craftman Storage System"
            style={{
              height: "80px",
              objectFit: "contain",
            }}
          />
          <Title level={4} style={{ margin: 0 }}>
            Login
          </Title>
        </div>

        <Form name="login" onFinish={onFinish} autoComplete="off" layout="vertical" initialValues={{
          email: "Admin",
          password: "Admin@321",
        }}>
          <Form.Item
            label="Email/Username"
            name="email"
            rules={[
              { required: true, message: "Please input your email or username!" },
              // { type: "email", message: "Please enter a valid email!" },
            ]}
          >
            <Input autoFocus prefix={<UserOutlined />} placeholder="Sample@gmail.com" size="large" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please input your password!" }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="password@123" size="large" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large" style={{ width: "100%" }}>
              Log in
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", marginTop: "16px", fontSize: "12px", color: "#666" }}>
          If you encounter any issues or require assistance, please contact your system administrator.
        </div>

      </Card>
    </div>
  )
}



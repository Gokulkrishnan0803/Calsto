import React, { useEffect, useState } from "react";
import {
  Layout,
  Menu,
  Drawer,
  Grid,
  theme,
  Button,
  Breadcrumb,
  Dropdown, Avatar, Tag, Badge
} from "antd";

import {
  PlusOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  IdcardOutlined,
  FolderOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  ClockCircleOutlined
} from "@ant-design/icons";
import * as Icons from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { TabViews } from "../../../../container/src/service/api";
import App from "../../App";
import Logo from '../../../public/images/image (13).png';
import * as signalR from "@microsoft/signalr";
import { getdbStatus } from "../../services/api";
import { io } from "socket.io-client";
import NotificationCenter from "./NotificationCenter"; // <-- new: bell dropdown, adjust path to wherever you save it
import {
  LayoutGrid, Boxes, Layers, Clock, CheckCircle2, XCircle, Wrench, Users,
  FileSignature, MapPin, Building2, Inbox, Bell, Settings, ChevronDown,
  RefreshCw, ClipboardList, FileBarChart2, Ruler,
} from "lucide-react";


const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const screens = useBreakpoint();
  // const socket = io("http://10.1.0.131:4001");
  const isTablet = screens.md && !screens.lg;
  const [menuList, setMenuList] = useState([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [openKeys, setOpenKeys] = useState([]);
  const [collapsed, setCollapsed] = useState(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [breadcrumbItems, setBreadcrumbItems] = useState([
    { title: "Home" },
  ]);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [connected, setConnected] = useState(false);
  const [active, setActive] = useState("Dashboard");
  const username = sessionStorage.getItem("username")?.trim();
  const role = sessionStorage.getItem("role")?.trim();
  const isAdmin = username === "Admin1";
  const isRole = role === "level3";

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const isMobile = !screens.md;

  const [Token, setToken] = useState(
    sessionStorage.getItem("access-token")
  );
  const UserName = sessionStorage.getItem('username') || 'User';

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      console.log("Internet Connected");
      setIsOnline(true);
    };

    const handleOffline = () => {
      console.log("Internet Disconnected");
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const NAV = [
    {
      label: "Dashboard",
      icon: LayoutGrid,
      path: "/mes/projects",
    },
    {
      label: "Project Dashboard",
      icon: Inbox,
      path: "/mes/enquiry",
    },
    {
      label: "Design Dashboard",
      icon: FileBarChart2,
      path: "/mes/design",
    },
  
    ...(!isAdmin
      ? [
        {
          label: "Design Management",
          icon: FileSignature,
          path: "/mes/design-acceptance",
        },
      ]
      : []),

        ...(!isRole
      ? [
        {
          label: "Fixtures",
          icon: Boxes,
          path: "/mes/add1",
        },
      ]
      : [])


  ];

  const handleMenuClick = (e) => {
    setSelectedKey(e.key);
    if (e.key === "logout") {
      sessionStorage.clear();

      window.location.replace("/");

      return;
    }
    let selectedMenu = null;
    let breadcrumb = [{ title: "Home" }];

    setBreadcrumbItems(breadcrumb);

    if (isMobile) {
      setDrawerVisible(false);
    }
  };

  if (!Token) {
    return <Navigate to="/" replace />;
  }

  const items = [
    {
      key: "welcome",
      label: <span style={{ fontWeight: "bold", cursor: "default" }}>Welcome Back {sessionStorage.getItem("username")}</span>,
      disabled: true,
    },
    {
      key: "user_profile",
      path: '/usermanagement/profile',
      icon: <IdcardOutlined />,
      label: "User Profile",
    },

    {
      key: "logout",
      path: '/',
      icon: <LogoutOutlined />,
      label: "Logout",
    },
  ];

  const formatDate = () => {
    return currentTime.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatTime = () => {
    return currentTime.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  // Fired when a notification is clicked in the bell dropdown —
  // route the user to the relevant fixture request based on notif type.
  const handleNotificationNavigate = (notification) => {
    if (notification.type === "raised" || notification.type === "due_soon") {
      navigate("/mes/design-acceptance");
    } else if (notification.type === "accepted" || notification.type === "rejected") {
      navigate("/mes/add1");
    }
  };

  return (
    <Layout
      style={{
        background:
          "linear-gradient(135deg, #f5f7fa 0%, #e4ecfb 100%)",
      }}
    >
      <Header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 64,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#fff",
          padding: "0 20px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
        }}
      >
        <div style={{ gap: 5, display: 'flex' }}>
          <div>
            <img
              src={Logo}
              alt="Logo"
              style={{
                height: 55,
                padding: "6px 12px",
                display: "block",
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%" }} />
            <Tag
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                borderRadius: 20,
                padding: "4px 12px",
                background: "#FBF3E2",
                border: "1px solid #E9C687",
                color: "#9C7A3C",
                fontWeight: 600,
              }}
            >
              <Badge status="processing" color="#C9A05C" />
              {NAV.find((x) => x.path === location.pathname)?.label || "Dashboard"}
            </Tag>
          </div>
        </div>

        <div className={screens.lg ? "cs-nav" : "bottom-tabs"} style={{ display: 'flex', gap: 50 }}>
          {NAV.map((n) => (
            <div
              key={n.label}
              className={`cs-navitem ${location.pathname === n.path ? "on" : ""
                }`}
              onClick={() => navigate(n.path)}
            >
              <n.icon size={35} strokeWidth={1.5} />
              <span>{n.label}</span>
            </div>
          ))}
        </div>


        <div style={{ display: 'flex', alignItems: 'center' }}>

          <div style={{ fontWeight: 'bold', color: "#997c15", marginRight: 10 }}>
            <Tag color={isOnline ? "#997c15" : "red"} >
              {isOnline ? "Online" : "Offline"}
            </Tag>
          </div>
          <div
            style={{
              marginRight: 8,
              border: "1px solid #E5E7EB",
              borderRadius: "50%",
              background:
                "linear-gradient(135deg,#E9C687,#C9A05C,#9C7A3C)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              // color:"white"
            }}
          >
            <NotificationCenter onNavigate={handleNotificationNavigate} />
          </div>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: "center",
            lineHeight: 2,
            padding: 10
          }}>
            {/* Enhanced DateTime Display */}
            {screens.lg && (

              <div style={{
                display: "flex",
                alignItems: "center",
                fontSize: "12px",
                fontWeight: 600,
                color: "#4A90E2"
                , gap: 4
              }}>


                <CalendarOutlined style={{ fontSize: "15px", marginRight: 5, color: "#997c15" }} />
                <span style={{ color: "black" }}>Date : </span>
                <span style={{
                  background: "linear-gradient(135deg, #997c15 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  letterSpacing: "0.3px",
                  color: '#997c15'
                }}>{formatDate()}</span>
              </div>
            )}
            {screens.lg && (
              <div style={{
                display: "flex",
                alignItems: "center",
                fontSize: "12px",
                fontWeight: 600,
                color: "#6780ED"
                , gap: 4
              }}>
                <ClockCircleOutlined style={{ fontSize: "15px", marginRight: 5, color: "#997c15" }} />
                <span style={{ color: "black" }}>Time: </span>
                <span style={{
                  background: "linear-gradient(135deg, #997c15 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  letterSpacing: "0.3px",
                  color: '#997c15'
                }}>{formatTime()}</span>
              </div>

            )}

          </div>

          {/* --- Notification bell, wired to NotificationCenter --- */}
          {/* <div style={{ marginRight: 8 }}>
            <NotificationCenter onNavigate={handleNotificationNavigate} />
          </div> */}

          <div>
            <Dropdown
              menu={{ items, onClick: handleMenuClick }}
              placement="bottomRight"
              trigger={["hover"]}
            >
              <Avatar
                style={{
                  cursor: "pointer",
                  fontSize: screens.md ? "2.2vh" : "1.8vh",
                  color: "#f0f2f5",
                  backgroundColor: "#997c15",
                  border: "1px solid #997c15"
                }}
                size={screens.md ? "large" : "default"}

                src=""
              >
                {UserName?.charAt(0)?.toUpperCase()}
              </Avatar>
            </Dropdown>
          </div>
        </div>
      </Header>


      <Content
        style={{
          paddingBottom: !screens.lg ? 80 : 0, // Space for bottom navbar
          minHeight: "100vh",
          overflow: "auto",
        }}
      >
        <App />
      </Content>
    </Layout >
  );
};

export default Navbar;
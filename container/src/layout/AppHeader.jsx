import { MenuFoldOutlined, MenuUnfoldOutlined, UserSwitchOutlined, UserOutlined, LogoutOutlined, TeamOutlined, BellFilled, CalendarOutlined, ClockCircleOutlined,IdcardOutlined} from "@ant-design/icons";
import { Avatar, Button, Layout, Tag, Dropdown, Grid, Badge } from "antd";
import { useNavigate } from "react-router-dom";
// import Logo from '../../public/images/craftman_storage_system.png';
import Logo from '../../public/images/craftsman_automation.png';

import AquaGrpLogo from '../../public/images/aquagrp.png';
import CompanyConfigPopup from "./CompanyConfigPopup";
import { useEffect, useState } from "react";

import '../styles/header.css';

const { useBreakpoint } = Grid;

const { Header } = Layout;

function AppHeader({ setCollapsed, collapsed }) {

  const Permission = JSON.parse(sessionStorage.getItem('user_permitted_pages') || '[]');

  const navigate = useNavigate();
  const screens = useBreakpoint();
  const UserName = sessionStorage.getItem('username') || 'User';

  const [OpenCompanyConfig, setOpenCompanyConfig] = useState(false);

  const HandleOpenCompanyConfig = () => {
    setOpenCompanyConfig(true);
  };

  const HandleCloseCompanyConfig = () => {
    setOpenCompanyConfig(false);
  };

  const items = [
    {
      key: "welcome",
      label: <span style={{ fontWeight: "bold", cursor: "default" }}>Welcome Back {UserName}</span>,
      disabled: true,
    },
    Permission?.includes("User Profile") &&
    {
      key: "user_profile",
      path: '/usermanagement/profile',
      icon: <IdcardOutlined />,
      label: "User Profile",
    },
    (Permission?.includes("User") ||
      Permission?.includes("User roles") ||
      Permission?.includes("Assign user & roles") ||
      Permission?.includes("Page groups") ||
      Permission?.includes("Pages & actions")) &&
    {
      key: "user_management",
      path: '/usermanagement',
      icon: <UserOutlined />,
      label: "User Management",
    },
    (Permission?.includes("Tenant") ||
      Permission?.includes("Tenant's Company")) &&
    {
      key: "tenant_management",
      path: '/tenant',
      icon: <TeamOutlined />,
      label: "Tenant Management",
    },
    Permission?.includes("Switch company") &&
    {
      key: "switch_company",
      path: location.pathname,
      icon: <UserSwitchOutlined />,
      label: "Switch line",
      onClick: HandleOpenCompanyConfig
    },
    {
      type: 'divider',
    },
    {
      key: "logout",
      path: '/',
      icon: <LogoutOutlined />,
      label: "Logout",
    },
  ];

  const handleMenuClick = ({ key }) => {

    const selectedItem = items.find((item) => item.key === key);

    if (selectedItem?.onClick) {
      selectedItem.onClick();
      return;
    }

    if (selectedItem?.path) {

      if (selectedItem.path === "/") {
        sessionStorage.clear();
      }

      navigate(selectedItem.path);

    }
  };

  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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

  let CurrentCompany = sessionStorage.getItem('current_company') || '-';
  let CurrentDepartment = sessionStorage.getItem('current_department') || '-';

  return (
    <Header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: '8vh',
        backdropFilter: "blur(10px)",
        background: "#fff",
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        borderBottom: "1px solid #eee",
        boxShadow: "0 2px 8px eee",
        zIndex: 1000,
      }}
    >
      {/* Left Section */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setCollapsed(!collapsed)}
          style={{
            fontSize: "2.8vh",
            width: '5vh',
            height: '5vh',
            transition: "all 0.3s ease",
            borderRadius: "8px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(74, 144, 226, 0.1)";
            e.currentTarget.style.color = "#4A90E2";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "inherit";
          }}
        />
        <img
          src={Logo}
          alt="Logo"
          style={{
            height: "8vh",
            objectFit: "contain",
            filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.1))"
          }}
        />
      </div>

      {/* Center Title */}
      {screens.md && (
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: "2.4vh",
          background: "linear-gradient(135deg, #2c3e50 0%, #4A90E2 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          letterSpacing: "0.5px",
          textShadow: "0px 1px 2px rgba(0,0,0,0.05)",
          marginLeft: "12vw"
        }}>
          Manufacturing Execution System
        </div>
      )}

      {/* Right Section */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginLeft: "auto",
          height: '100%'
        }}
      >


        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: "center",
          lineHeight: 2
        }}>
          {/* Enhanced DateTime Display */}
          {screens.lg && (

            <div style={{
              display: "flex",
              alignItems: "center",
              fontSize: "1.7vh",
              fontWeight: 600,
              color: "#4A90E2"
            }}>


              <CalendarOutlined style={{ fontSize: "1.8vh" }} />
              <span style={{ color: "black" }}>Date: </span>
              <span style={{
                background: "linear-gradient(135deg, #2c3e50 0%, #4A90E2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.3px"
              }}>{formatDate()}</span>
            </div>
          )}
          {screens.lg && (
            <div style={{
              display: "flex",
              alignItems: "center",
              fontSize: "1.7vh",
              fontWeight: 600,
              color: "#6780ED"
            }}>
              <ClockCircleOutlined style={{ fontSize: "1.8vh" }} />
              <span style={{ color: "black" }}>Time: </span>
              <span style={{
                background: "linear-gradient(135deg, #2c3e50 0%, #4A90E2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.3px"
              }}>{formatTime()}</span>
            </div>

          )}

        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: "center",
          alignItems: "flex-start",
          lineHeight: 2
        }}>

          {screens.lg && (
            <div style={{
              display: "flex",
              alignItems: "center",
              fontSize: "1.7vh",
              fontWeight: 600,
              color: "#4A90E2",
              flexDirection: "column",
               cursor: Permission?.includes("Switch company") ? "pointer" : "default"
            }}
              onClick={() => {
                Permission?.includes("Switch company") &&
                  HandleOpenCompanyConfig();
              }}
            >
              {/* <span style={{ color: "black" }}>Active Line </span> */}
              <Tag size="large" className="blink-green" color="green"  >{CurrentCompany}</Tag>
            </div>
          )}

          {/* {screens.lg && (
            <div style={{
              display: "flex",
              alignItems: "center",
              fontSize: "1.7vh",
              fontWeight: 600,
              color: "#4A90E2"
            }}>
              <span style={{ color: "black" }}>Department: </span>
              <span style={{
                background: "linear-gradient(135deg, #2c3e50 0%, #4A90E2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.3px"
              }}>{CurrentDepartment}</span>
            </div>
          )} */}

        </div>

        {/* Enhanced Bell Icon with Badge */}
        {screens.md && (
          <Badge size="small">
            <Button
              onClick={() => {
                navigate('/live_alarm');
              }}
              type="text"
              style={{
                transition: "all 0.3s ease",
                borderRadius: "8px",
                width: '5vh',
                height: '5vh',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(204, 0, 0, 0.08)";
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <BellFilled className="alarm-ring-header" style={{
                fontSize: "2.8vh",
                color: '#FF7276',
                transform: "rotate(15deg)"
              }} />
            </Button>
          </Badge>
        )}

        {/* Enhanced Avatar */}
        <Dropdown
          menu={{ items, onClick: handleMenuClick }}
          placement="bottomRight"
          trigger={["hover"]}
        >
          <Avatar
            style={{
              cursor: "pointer",
              fontSize: screens.md ? "2.2vh" : "1.8vh",
            }}
            size={screens.md ? "large" : "default"}

            src=""
          >
            {UserName?.charAt(0)?.toUpperCase()}
          </Avatar>
        </Dropdown>
      </div>

      <CompanyConfigPopup
        open={OpenCompanyConfig}
        onClose={HandleCloseCompanyConfig}
      />
    </Header>



  );
}

export default AppHeader;

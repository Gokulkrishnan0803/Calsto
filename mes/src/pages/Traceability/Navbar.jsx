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
// import { useNavigate } from "react-router-dom";
import { TabViews } from "../../../../container/src/service/api";
import App from "../../App";
import Logo from '../../../public/images/image (13).png';
import * as signalR from "@microsoft/signalr";
import { getdbStatus } from "../../services/api";
import { io } from "socket.io-client";

const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const Navbar = () => {
  // const navigate = useNavigate();
  const screens = useBreakpoint();
  const socket = io("http://10.1.0.131:4001");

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

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl("https://localhost:5001/dbStatusHub")
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => {
        console.log("SignalR Connected");
      })
      .catch(err => console.error(err));

    connection.on("DatabaseStatus", (status) => {
      setConnected(status);
    });

    return () => {
      connection.stop();
    };
  }, []);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const isMobile = !screens.md;

  const [Token, setToken] = useState(
    sessionStorage.getItem("access-token")
  );
  const UserName = sessionStorage.getItem('username') || 'User';

  // const db = async () => {
  //   try {
  //     const status = await getdbStatus();

  //     console.log(status); // Check what is returned

  //     console.log(status.data.connected); // If getdbStatus returns axios response

  //     setConnected(status.data.connected);
  //   } catch (err) {
  //     console.log(err);
  //   }
  // };
  // useEffect(()=>{
  //   db()
  // },[])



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
  // const getViews = async () => {
  //   try {
  //     const user = sessionStorage.getItem("username");

  //     const response = await TabViews();

  //     console.log("API RESPONSE :", response.data.data);

  //     const formattedMenu = response.data.data.map((item) => ({
  //       key: String(item.Id),

  //       label: item.TabName,

  //       icon: React.createElement(
  //         Icons[item.Icon] || Icons.FolderOutlined
  //       ),

  //       route:
  //         item.subMenus?.length > 0
  //           ? undefined
  //           : "projects",

  //       viewsName: item.ViewsName,
  //       projectDetails: item.ProjectDetails,

  //       children:
  //         item.subMenus?.length > 0
  //           ? item.subMenus.map((sub) => ({

  //             key: String(sub.Menu_id),

  //             label: sub?.label,

  //             icon: React.createElement(
  //               Icons[item.Icon] || Icons.FolderOutlined
  //             ),

  //             route: "projects",

  //             viewsName: sub?.viewName,
  //             projectDetails: sub?.projectDetails,

  //             parentKey: String(item.Id),
  //           }))
  //           : undefined,
  //     }));

  //     if (user === "admin") {
  //       formattedMenu.push({
  //         key: "add",
  //         label: "Add",
  //         icon: <PlusOutlined />,
  //         route: "add",
  //       });
  //     }

  //     setMenuList(formattedMenu);

  //     if (formattedMenu.length > 0) {
  //       let selectedMenu = formattedMenu[0];
  //       setSelectedMenu(selectedMenu);
  //       // setSelectedKey(selectedMenu.key);
  //       let breadcrumb = [{ title: "Home" }];

  //       if (selectedMenu.children?.length > 0) {
  //         setOpenKeys([selectedMenu.key]);

  //         breadcrumb.push({
  //           title: selectedMenu.label,
  //         });

  //         selectedMenu = selectedMenu.children[0];

  //         breadcrumb.push({
  //           title: selectedMenu.label,
  //         });
  //       } else {
  //         breadcrumb.push({
  //           title: selectedMenu.label,
  //         });
  //       }

  //       setBreadcrumbItems(breadcrumb);
  //       setSelectedKey(selectedMenu.key);

  //       if (selectedMenu.route) {
  //         navigate(`/${selectedMenu.route}`, {
  //           state: {
  //             viewsName: selectedMenu.viewsName,
  //             projectDetails: selectedMenu.projectDetails,
  //           },
  //         });
  //       }
  //     }
  //   } catch (err) {
  //     console.log(err);
  //   }
  // };

  // useEffect(() => {
  //   getViews();
  // }, []);

  const handleMenuClick = (e) => {
    setSelectedKey(e.key);
    if (e.key === "logout") {
      sessionStorage.clear();

      window.location.replace("/");

      return;
    }
    let selectedMenu = null;
    let breadcrumb = [{ title: "Home" }];

    ;



    setBreadcrumbItems(breadcrumb);

    // if (selectedMenu?.route) {
    //   navigate(`/${selectedMenu.route}`, {
    //     state: {
    //       viewsName: selectedMenu.viewsName,
    //       projectDetails: selectedMenu.projectDetails,
    //     },
    //   });
    // }
    // if (selectedMenu?.path) {

    //   if (selectedItem.path === "/") {
    //     sessionStorage.clear();
    //   }

    //   navigate(selectedItem.path);

    // }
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

  return (
    <Layout
      style={{
        background:
          "linear-gradient(135deg, #f5f7fa 0%, #e4ecfb 100%)",
      }}
    >
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background:
            'white',
          padding: "0 20px",
          borderBottom: "none",
          boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
          position: "sticky",
          top: 0,
          zIndex: 1000,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}
        >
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

          <div
            style={{
              fontSize: "24px",
              color: "#ccc",
              fontWeight: 300
            }}
          >
            |
          </div>

          <div
            style={{
              fontSize: "18px",
              fontWeight: 600,
              color: "#333"
            }}
          >
            Dashboard
          </div>
        </div>

        <div style={{ display: 'flex' }}>

          <div style={{fontWeight:'bold'}}>
            <Tag color={isOnline ? "green" : "red"} >
              {isOnline ? "Online" : "Offline"}
            </Tag>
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
              }}>


                <CalendarOutlined style={{ fontSize: "12px", marginRight: 5 }} />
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
                fontSize: "12px",
                fontWeight: 600,
                color: "#6780ED",

              }}>
                <ClockCircleOutlined style={{ fontSize: "12px", marginRight: 5 }} />
                <span style={{ color: "black" }}>Time: </span>
                <span style={{
                  background: "linear-gradient(135deg, #2c3e50 0%, #4A90E2 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  letterSpacing: "0.3px",

                }}>{formatTime()}</span>
              </div>

            )}

          </div>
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

      <Layout>



        {/* ================= CONTENT ================= */}
        <Layout
          style={{
            color: "black",

          }}
        >
          <Content>
          </Content>
        </Layout>
      </Layout>
    </Layout >
  );
};

export default Navbar;
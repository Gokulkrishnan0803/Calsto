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
  // useEffect(() => {
  //   const connection = new signalR.HubConnectionBuilder()
  //     .withUrl("https://localhost:5001/dbStatusHub")
  //     .withAutomaticReconnect()
  //     .build();

  //   connection
  //     .start()
  //     .then(() => {
  //       console.log("SignalR Connected");
  //     })
  //     .catch(err => console.error(err));

  //   connection.on("DatabaseStatus", (status) => {
  //     setConnected(status);
  //   });

  //   return () => {
  //     connection.stop();
  //   };
  // }, []);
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

  const NAV = [
    {
      label: "Dashboard",
      icon: LayoutGrid,
      path: "/mes/projects",
    },

    ...(!isRole
      ? [
        {
          label: "Fixtures",
          icon: Boxes,
          path: "/mes/add1",
        },
      ]
      : []),

    // {
    //   label: "Fixtures",
    //   icon: Boxes,
    //   path: "/mes/add1",
    // },
    {
      label: "Enquiry",
      icon: Inbox,
      path: "/mes/enquiry",
    },
    ...(!isAdmin
      ? [
        {
          label: "Design Requests",
          icon: FileSignature,
          path: "/mes/design-acceptance",
        },
      ]
      : []),
    // {
    //   label: "Reports",
    //   icon: FileBarChart2,
    //   path: "/mes/view",
    // },
    {
      label: "Design",
      icon: FileBarChart2,
      path: "/mes/design",
    },
    // {
    //   label: "Master",
    //   icon: FileBarChart2,
    //   path: "/mes/master",
    // },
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
        {/* <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            justifyContent: 'space-between'
          }}
        > */}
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

        <div className={screens.lg ? "cs-nav" : "bottom-tabs"} style={{ display: 'flex', gap: 50}}>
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


        <div style={{ display: 'flex' }}>

          <div style={{ fontWeight: 'bold', color: "#997c15", marginRight: 10 }}>
            <Tag color={isOnline ? "#997c15" : "red"} >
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
        {/* </div> */}
      </Header>


      <Content
  style={{
    // marginTop: 64, // Header height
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












// import React, { useEffect, useState } from "react";
// import {
//   Layout,
//   Menu,
//   Drawer,
//   Grid,
//   theme,
//   Button,
//   Breadcrumb,
//   Dropdown, Avatar, Tag, Badge
// } from "antd";

// import {
//   PlusOutlined,
//   MenuFoldOutlined,
//   MenuUnfoldOutlined,
//   LogoutOutlined,
//   IdcardOutlined,
//   FolderOutlined,
//   AppstoreOutlined,
//   CalendarOutlined,
//   ClockCircleOutlined,
//   DatabaseOutlined,
//   FileTextOutlined,
//   BarChartOutlined,
//   BellOutlined,
//   SettingOutlined,
//   DownOutlined,
// } from "@ant-design/icons";
// import * as Icons from "@ant-design/icons";
// // import { useNavigate } from "react-router-dom";
// import { TabViews } from "../../../../container/src/service/api";
// import App from "../../App";
// import Logo from '../../../public/images/image (13).png';
// import * as signalR from "@microsoft/signalr";
// import { getdbStatus } from "../../services/api";
// import { io } from "socket.io-client";

// const { Header, Sider, Content } = Layout;
// const { useBreakpoint } = Grid;
// import {
//   LayoutGrid, Boxes, Layers, Clock, CheckCircle2, XCircle, Wrench, Users,
//   FileSignature, MapPin, Building2, Inbox, Bell, Settings, ChevronDown,
//   RefreshCw, ClipboardList, FileBarChart2, Ruler,
// } from "lucide-react";
// const Navbar = ({ onNavigate }) => {
//   // const navigate = useNavigate();
//   const screens = useBreakpoint();
//   // const socket = io("http://10.1.0.131:4001");

//   const [menuList, setMenuList] = useState([]);
//   const [selectedKey, setSelectedKey] = useState("");
//   const [openKeys, setOpenKeys] = useState([]);
//   const [collapsed, setCollapsed] = useState(true);
//   const [drawerVisible, setDrawerVisible] = useState(false);
//   const [breadcrumbItems, setBreadcrumbItems] = useState([
//     { title: "Home" },
//   ]);
//   const [selectedMenu, setSelectedMenu] = useState(null);
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const [connected, setConnected] = useState(false);

//   // useEffect(() => {
//   //   const connection = new signalR.HubConnectionBuilder()
//   //     .withUrl("https://localhost:5001/dbStatusHub")
//   //     .withAutomaticReconnect()
//   //     .build();

//   //   connection
//   //     .start()
//   //     .then(() => {
//   //       console.log("SignalR Connected");
//   //     })
//   //     .catch(err => console.error(err));

//   //   connection.on("DatabaseStatus", (status) => {
//   //     setConnected(status);
//   //   });

//   //   return () => {
//   //     connection.stop();
//   //   };
//   // }, []);
//   const {
//     token: { colorBgContainer, borderRadiusLG },
//   } = theme.useToken();

//   const isMobile = !screens.md;

//   const [Token, setToken] = useState(
//     sessionStorage.getItem("access-token")
//   );
//   const UserName = sessionStorage.getItem('username') || 'User';

//   // const db = async () => {
//   //   try {
//   //     const status = await getdbStatus();

//   //     console.log(status); // Check what is returned

//   //     console.log(status.data.connected); // If getdbStatus returns axios response

//   //     setConnected(status.data.connected);
//   //   } catch (err) {
//   //     console.log(err);
//   //   }
//   // };
//   // useEffect(()=>{
//   //   db()
//   // },[])



//   const [isOnline, setIsOnline] = useState(navigator.onLine);
//   const [active, setActive] = useState("Dashboard");

//   useEffect(() => {
//     const handleOnline = () => {
//       console.log("Internet Connected");
//       setIsOnline(true);
//     };

//     const handleOffline = () => {
//       console.log("Internet Disconnected");
//       setIsOnline(false);
//     };

//     window.addEventListener("online", handleOnline);
//     window.addEventListener("offline", handleOffline);

//     return () => {
//       window.removeEventListener("online", handleOnline);
//       window.removeEventListener("offline", handleOffline);
//     };
//   }, []);
//   // const getViews = async () => {
//   //   try {
//   //     const user = sessionStorage.getItem("username");

//   //     const response = await TabViews();

//   //     console.log("API RESPONSE :", response.data.data);

//   //     const formattedMenu = response.data.data.map((item) => ({
//   //       key: String(item.Id),

//   //       label: item.TabName,

//   //       icon: React.createElement(
//   //         Icons[item.Icon] || Icons.FolderOutlined
//   //       ),

//   //       route:
//   //         item.subMenus?.length > 0
//   //           ? undefined
//   //           : "projects",

//   //       viewsName: item.ViewsName,
//   //       projectDetails: item.ProjectDetails,

//   //       children:
//   //         item.subMenus?.length > 0
//   //           ? item.subMenus.map((sub) => ({

//   //             key: String(sub.Menu_id),

//   //             label: sub?.label,

//   //             icon: React.createElement(
//   //               Icons[item.Icon] || Icons.FolderOutlined
//   //             ),

//   //             route: "projects",

//   //             viewsName: sub?.viewName,
//   //             projectDetails: sub?.projectDetails,

//   //             parentKey: String(item.Id),
//   //           }))
//   //           : undefined,
//   //     }));

//   //     if (user === "admin") {
//   //       formattedMenu.push({
//   //         key: "add",
//   //         label: "Add",
//   //         icon: <PlusOutlined />,
//   //         route: "add",
//   //       });
//   //     }

//   //     setMenuList(formattedMenu);

//   //     if (formattedMenu.length > 0) {
//   //       let selectedMenu = formattedMenu[0];
//   //       setSelectedMenu(selectedMenu);
//   //       // setSelectedKey(selectedMenu.key);
//   //       let breadcrumb = [{ title: "Home" }];

//   //       if (selectedMenu.children?.length > 0) {
//   //         setOpenKeys([selectedMenu.key]);

//   //         breadcrumb.push({
//   //           title: selectedMenu.label,
//   //         });

//   //         selectedMenu = selectedMenu.children[0];

//   //         breadcrumb.push({
//   //           title: selectedMenu.label,
//   //         });
//   //       } else {
//   //         breadcrumb.push({
//   //           title: selectedMenu.label,
//   //         });
//   //       }

//   //       setBreadcrumbItems(breadcrumb);
//   //       setSelectedKey(selectedMenu.key);

//   //       if (selectedMenu.route) {
//   //         navigate(`/${selectedMenu.route}`, {
//   //           state: {
//   //             viewsName: selectedMenu.viewsName,
//   //             projectDetails: selectedMenu.projectDetails,
//   //           },
//   //         });
//   //       }
//   //     }
//   //   } catch (err) {
//   //     console.log(err);
//   //   }
//   // };

//   // useEffect(() => {
//   //   getViews();
//   // }, []);

//   const handleMenuClick = (e) => {
//     setSelectedKey(e.key);
//     if (e.key === "logout") {
//       sessionStorage.clear();

//       window.location.replace("/");

//       return;
//     }
//     let selectedMenu = null;
//     let breadcrumb = [{ title: "Home" }];

//     ;



//     setBreadcrumbItems(breadcrumb);

//     // if (selectedMenu?.route) {
//     //   navigate(`/${selectedMenu.route}`, {
//     //     state: {
//     //       viewsName: selectedMenu.viewsName,
//     //       projectDetails: selectedMenu.projectDetails,
//     //     },
//     //   });
//     // }
//     // if (selectedMenu?.path) {

//     //   if (selectedItem.path === "/") {
//     //     sessionStorage.clear();
//     //   }

//     //   navigate(selectedItem.path);

//     // }
//     if (isMobile) {
//       setDrawerVisible(false);
//     }
//   };

//   if (!Token) {
//     return <Navigate to="/" replace />;
//   }

//   const items = [
//     {
//       key: "welcome",
//       label: <span style={{ fontWeight: "bold", cursor: "default" }}>Welcome Back {sessionStorage.getItem("username")}</span>,
//       disabled: true,
//     },
//     {
//       key: "user_profile",
//       path: '/usermanagement/profile',
//       icon: <IdcardOutlined />,
//       label: "User Profile",
//     },

//     {
//       key: "logout",
//       path: '/',
//       icon: <LogoutOutlined />,
//       label: "Logout",
//     },
//   ];



//   const formatDate = () => {
//     return currentTime.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric"
//     });
//   };
//   const NAV = [
//     { label: "Dashboard", icon: LayoutGrid, active: true },
//     { label: "Fixtures", icon: Boxes },
//     { label: "Enquiry", icon: Inbox },
//     { label: "Design Requests", icon: FileSignature },
//     { label: "Reports", icon: FileBarChart2 },
//   ];
//   const formatTime = () => {
//     return currentTime.toLocaleTimeString("en-IN", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true
//     });
//   };

//   return (
//     <Layout
//       style={{
//         background:
//           "linear-gradient(135deg, #f5f7fa 0%, #e4ecfb 100%)",
//       }}
//     >
//       <Header
//         style={{
//           position: "fixed",
//           top: 0,
//           left: 0,
//           right: 0,
//           zIndex: 1000,
//           background: "#fff",
//           padding: "0 30px",
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           boxShadow: "0 2px 12px rgba(0,0,0,.05)",
//         }}
//       >
//         {/* LEFT */}
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 35,
//           }}
//         >
//           <div
//             style={{
//               fontSize: 30,
//               fontWeight: 800,
//               letterSpacing: 1,
//             }}
//           >
//             <span style={{ color: "#111" }}>CAL</span>

//             <span
//               style={{
//                 background:
//                   "linear-gradient(135deg,#E9C687,#C9A05C,#9C7A3C)",
//                 WebkitBackgroundClip: "text",
//                 color: "transparent",
//               }}
//             >
//               SHOP
//             </span>
//           </div>
//           <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
//             <span style={{ width: 6, height: 6, borderRadius: "50%" }} />
//             <span style={{ fontSize: 13.5, fontWeight: 500 }}>{active}</span>
//           </div>
//           <div className="cs-nav" style={{ display: "flex", alignItems: "center", gap: 20 }}>
//             {NAV.map((n) => (
//               <div key={n.label} className={`cs-navitem ${active === n.label ? "on" : ""}`} onClick={() => setActive(n.label)}>
//                 <n.icon size={15} strokeWidth={2.2} />
//                 {n.label}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* RIGHT */}

//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 22,
//           }}
//         >
//           <div
//             style={{
//               textAlign: "right",
//             }}
//           >
//             <div
//               style={{
//                 color: "#999",
//                 fontSize: 11,
//               }}
//             >
//               Today
//             </div>

//             <div
//               style={{
//                 fontWeight: 700,
//                 fontSize: 13,
//               }}
//             >
//               {formatDate()}
//             </div>
//           </div>

//           <Badge dot color="red">
//             <BellOutlined
//               style={{
//                 fontSize: 18,
//                 cursor: "pointer",
//               }}
//             />
//           </Badge>

//           <SettingOutlined
//             style={{
//               fontSize: 18,
//               cursor: "pointer",
//             }}
//           />

//           <Dropdown
//             menu={{
//               items,
//               onClick: handleMenuClick,
//             }}
//           >
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 cursor: "pointer",
//                 gap: 10,
//               }}
//             >
//               <Avatar
//                 size={38}
//                 style={{
//                   background:
//                     "linear-gradient(135deg,#E9C687,#C9A05C,#9C7A3C)",
//                   color: "#fff",
//                   fontWeight: 700,
//                 }}
//               >
//                 {UserName.charAt(0)}
//               </Avatar>

//               <div>
//                 <div
//                   style={{
//                     fontWeight: 700,
//                     fontSize: 14,
//                   }}
//                 >
//                   {UserName}
//                 </div>

//                 <div
//                   style={{
//                     color: "#888",
//                     fontSize: 11,
//                   }}
//                 >
//                   Production Manager • ID 42
//                 </div>
//               </div>

//               <DownOutlined
//                 style={{
//                   color: "#999",
//                 }}
//               />
//             </div>
//           </Dropdown>
//         </div>
//       </Header>


//       <Content>
//         <App onNavigate={onNavigate} />
//       </Content>
//     </Layout >
//   );
// };

// export default Navbar;

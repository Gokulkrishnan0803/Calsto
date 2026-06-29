import { useEffect, useState } from "react";
import AppHeader from "./layout/AppHeader";
import Sidebar from "./layout/Sidebar";
import Routes from "./routes/Routes";
import { Layout, Drawer, Grid, message } from "antd";
import "./styles/layout.css";
import AppFooter from "./layout/Footer";
import { useLocation } from "react-router-dom";

const { Content } = Layout;
const { useBreakpoint } = Grid;

//  Global AntD message config
message.config({
  top: '8vh',
  duration: 3,
  maxCount: 3,
});

function App() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const screens = useBreakpoint();

  // hide sidebar for other purposes
  const [HideSidebar, setHideSidebar] = useState(false);
  useEffect(() => {
    if (location.pathname?.includes('tv_display')) {
      setHideSidebar(true);
    } else {
      setHideSidebar(false);
    }
  }, [location]);

  const isMobile = !screens.md || HideSidebar;

  const [Token, setToken] = useState(sessionStorage.getItem("access-token"));
  const [defaults, setDefault] = useState(sessionStorage.getItem("default"));

  useEffect(() => {
    const t = sessionStorage.getItem("access-token");
    const ts = sessionStorage.getItem("default");
    setDefault(ts);
    setToken(t);
  }, [location]);

  // continuous running script
  useEffect(() => {
    const intervalId = setInterval(() => {
      sessionStorage.setItem('api_url', process.env.API_BASE_URL);
      sessionStorage.setItem('client_name', process.env.CLIENT_NAME);
    }, 1);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  // Public view
  if (!Token || location.pathname === '/') {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "98vh",
          background: "#f0f2f5",
        }}
      >
        <Routes />
      </div>
    );
  }

  // Layout content (reusable)
  const layoutContent = (
    <Layout style={{ minHeight: "98vh" }}>
      {/* Header */}
      {/* <AppHeader
        collapsed={collapsed}
        setCollapsed={() =>
          isMobile ? setDrawerVisible(true) : setCollapsed(!collapsed)
        }
      /> */}
        {/* Main Content */}
        <Layout
          style={{
            // marginLeft: !isMobile ? (collapsed ? 80 : 200) : 0,
            transition: 'all 0.3s ease-in-out'
          }}
        >
          <Content
            style={{
              padding: 5,
              borderRadius: 5,
              overflow: "auto",
            }}
          >
            <Routes />
          </Content>
        </Layout>

        {/* Footer */}
        <AppFooter isMobile={isMobile} collapsed={collapsed} />
      
    </Layout>
  );

  // ✅ Conditional Wrapper
  return(
      layoutContent
  );
}

export default App;
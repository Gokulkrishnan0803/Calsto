import React from "react";
import { Layout, Typography } from "antd";
import dayjs from "dayjs";

const { Footer } = Layout;
const { Link } = Typography;

function AppFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <Footer
      style={{
        textAlign: "center",
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: '3vh',          
        padding: "0 8px",    
        background: "#fff",
        lineHeight: "3vh",  
        borderTop: "1px solid #eee",
        fontSize: "1.8vh",  
        zIndex:100
      }}
    >

      @{currentYear} <Link style={{fontSize:'1.8vh'}} href="https://www.craftsmanautomation.com/" target="_blank">
        www.craftsmanautomation.com
      </Link> All rights reserved

    </Footer>
  );
}

export default AppFooter;

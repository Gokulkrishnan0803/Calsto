import React, { useState, useEffect } from "react";
import * as Icons from "@ant-design/icons";
import { Layout, Menu, theme,Tooltip} from "antd";
import { useLocation, useNavigate } from "react-router-dom";
// import { useFilteredMenu } from "./FilterMenu";

const { Sider } = Layout;


//  Convert JSON into AntD Menu format
const renderMenuItems = (items) =>
  items.map(({ key, icon, label, path, children }) => {
    const IconComp = icon && Icons[icon];
    const tooltip = (
      <Tooltip title={label} placement="top">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3}}>
          {IconComp && <IconComp />}
          <span>{label}</span>
        </span>
      </Tooltip>
    );
    if (children) {
      return {
        key,
        // icon: IconComp ? <IconComp /> : null,
        label:tooltip,
        children: renderMenuItems(children),
        title: null,
      };
    }
    return {
      key,
      // icon: IconComp ? <IconComp /> : null,
      label:tooltip,
      path, // keep path to access later
      title: null,
    };
  });

//  Recursively find menu key from path
const findKeyByPath = (items, path) => {
  for (const item of items) {
    if (item.path === path) return item.key;
    if (item.children) {
      const childKey = findKeyByPath(item.children, path);
      if (childKey) return childKey;
    }
  }
  return null;
};

function Sidebar({ collapsed, mobile, setDrawerVisible }) {
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const navigate = useNavigate();
  const location = useLocation();

// menu from customer menu filter
  const {MenuJson} = useFilteredMenu();


  //  Match current path → key
  const selectedKey = findKeyByPath(MenuJson, location.pathname);

  // Handle menu click
  const handleMenuClick = ({ key, item }) => {
    const { path } = item.props;
    if (path && path !== location.pathname) {
      navigate(path);
      mobile && setDrawerVisible(false);
    }
  };

  return (
    <Sider
      collapsible={!mobile}
      collapsed={collapsed}
      trigger={null}
      width={200}
      style={{
        background: colorBgContainer,
        position: mobile ? "relative" : "fixed",
        top: mobile ? 0 : '8vh',
        bottom: mobile ? 0 : '1vh',
        left: 0,
        height: mobile ? "100%" : "95vh",
        borderRight: "1px solid #eee",
      }}
    >
      <Menu
        mode="inline"
        selectedKeys={selectedKey ? [selectedKey] : []} //  highlight based on route
        items={renderMenuItems(MenuJson)}
        style={{ height: "100%",overflowY:'auto',paddingBottom:'50px'}}
        onClick={handleMenuClick}
      />
    </Sider>
  );
}

export default Sidebar;

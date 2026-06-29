const { merge } = require("webpack-merge");
const { ModuleFederationPlugin } = require("webpack").container;
const common = require("./webpack.common.js");

// Get LAN IP
const hostip = Object.values(require("os").networkInterfaces())
  .flat()
  .filter((item) => !item.internal && item.family === "IPv4")
  .find(Boolean)?.address;

const HOST_IP = process.env.HOST_IP || hostip;

const devConfig = {
  mode: "development",
  devtool: "inline-source-map",
  devServer: {
    port: 3000,
    host: "0.0.0.0", // allow LAN access
    hot: true,              // enables Hot Module Replacement
    liveReload: true,       // enables auto reload when HMR fails
    open: true,             // auto open in browser
    historyApiFallback: true, // needed for React Router
  },
  output: {
    publicPath: `http://${HOST_IP}:3000/`,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "container",
      remotes: {
        home: `home@http://${HOST_IP}:3001/remoteEntry.js`,
        auth: `auth@http://${HOST_IP}:3002/remoteEntry.js`,

        usermanagement: `usermanagement@http://${HOST_IP}:3005/remoteEntry.js`,
        tenant: `tenant@http://${HOST_IP}:3015/remoteEntry.js`,

        settings: `settings@http://${HOST_IP}:3007/remoteEntry.js`,
        dashboard: `dashboard@http://${HOST_IP}:3008/remoteEntry.js`,
        tv_display: `tv_display@http://${HOST_IP}:3010/remoteEntry.js`,
        dynamic_menu: `dynamic_menu@http://${HOST_IP}:3009/remoteEntry.js`,
        dynamic_pages: `dynamic_pages@http://${HOST_IP}:3011/remoteEntry.js`,
        mes: `mes@http://${HOST_IP}:3021/remoteEntry.js`,
        overview:`overview@http://${HOST_IP}:3012/remoteEntry.js`,
        cpcpk:`cpcpk@http://${HOST_IP}:3013/remoteEntry.js`
      },
      shared: {
        react: { singleton: true, requiredVersion: false },
        "react-dom": { singleton: true, requiredVersion: false },
        "react-router-dom": { singleton: true, requiredVersion: false },
        antd: { singleton: true, requiredVersion: false },
        axios: { singleton: true, requiredVersion: false },
      },
    }),
  ],
}

module.exports = merge(common, devConfig);

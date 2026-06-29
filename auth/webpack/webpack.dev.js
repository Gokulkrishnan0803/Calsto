const { merge } = require("webpack-merge");
 const common = require("./webpack.common.js");
 
// Dynamic LAN IP detection
const hostip = Object.values(require("os").networkInterfaces())
  .flat()
  .filter((item) => !item.internal && item.family === "IPv4")
  .find(Boolean)?.address;

const HOST_IP = process.env.HOST_IP ? process.env.HOST_IP : hostip;

const devConfig = {
  mode: "development",
  devtool: "inline-source-map",
  devServer: {
    port: 3002,
    host: "0.0.0.0",
    historyApiFallback: true,
    hot: true,
  },

  output: {
    publicPath: `http://${HOST_IP}:3002/`,
  }
}

module.exports = merge(common, devConfig);

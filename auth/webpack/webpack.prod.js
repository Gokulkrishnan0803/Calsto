const { merge } = require("webpack-merge");
const common = require("./webpack.common.js");
const path = require("path");

const prodConfig = {
  mode: "production",
  output: {
    path: path.resolve(__dirname, "../dist"),
    filename: "[name].[contenthash].js",
    publicPath: "auto", // Change to your deploy path
    clean: true,
  },
  optimization: {
    splitChunks: {
      chunks: "all",
    }, 
  },
  performance: {
    maxAssetSize: 5000000, // 5 MB
    maxEntrypointSize: 5000000,
    hints: "warning"
  }
}

module.exports = merge(common, prodConfig);
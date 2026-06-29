require("dotenv").config();
const HtmlWebpackPlugin = require("html-webpack-plugin");
const Dotenv = require("dotenv-webpack");
const CopyWebpackPlugin = require('copy-webpack-plugin');
module.exports = {
  entry: "./src/index.js",
  resolve: {
    extensions: [".js", ".jsx"],
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
        },
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.(png|jpe?g|gif|svg)$/i,
        type: "asset/resource",
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
      templateParameters: {
        BASE_PATH: process.env.BASE_PATH || '/' // Fallback to default
      }
    }),
    new Dotenv(), // Load environment variables from .env file

    // Copy service worker and manifest to dist <- for install pwa(app) 
    new CopyWebpackPlugin({
      patterns: [
        { from: 'public/service-worker.js', to: 'service-worker.js' },
        {
          from: 'public/manifest.json', to: 'manifest.json', transform(content) {
            const basePath = process.env.BASE_PATH || "/";
            // Replace BASE_PATH_PLACEHOLDER with the actual BASE_PATH
            return content.toString().replace(/BASE_PATH/g, basePath);
          },
        },
        { from: 'public/images/icon-*.png', to: 'images/[name][ext]' },
        { from: 'public/images/fav.png', to: 'images/[name][ext]' },
        { from: 'public/images/c_automation_fav.png', to: 'images/[name][ext]' }
      ],
    }),
  ],

};

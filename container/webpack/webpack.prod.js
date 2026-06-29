require("dotenv").config();
const { merge } = require("webpack-merge");
const path = require("path");
const { ModuleFederationPlugin } = require("webpack").container;
const common = require("./webpack.common.js");

const ProductionDomain = process.env.PRODUCTION_DOMAIN || "http://192.168.221.6:90";
const basePath = process.env.BASE_PATH || "/"; // Default to root if not set
const mfpPath = `/mfp`;

const domain = `${ProductionDomain}${basePath}${mfpPath}`.replace(/([^:]\/)\/+/g, '$1').replace(/\/$/, '');

const prodConfig = {
  mode: "production",
  output: {
    path: path.resolve(__dirname, "../dist"),
    filename: "[name].[contenthash].js",
    publicPath: "auto", // Let Webpack detect at runtime
    clean: true, // Remove old dist files before build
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
  },
  // devtool: "source-map",
  plugins: [
    new ModuleFederationPlugin({
      name: "container",
      remotes: {
        auth: `auth@${domain}/auth/remoteEntry.js`,
        home: `home@${domain}/home/remoteEntry.js`,
        usermanagement: `usermanagement@${domain}/usermanagement/remoteEntry.js`,
        tenant: `tenant@${domain}/tenant/remoteEntry.js`,

        settings: `settings@${domain}/settings/remoteEntry.js`,
        dashboard: `dashboard@${domain}/dashboard/remoteEntry.js`,
        tv_display: `tv_display@${domain}/tv_display/remoteEntry.js`,
        dynamic_menu: `dynamic_menu@${domain}/dynamic_menu/remoteEntry.js`,
        dynamic_pages: `dynamic_pages@${domain}/dynamic_pages/remoteEntry.js`,
        mes: `mes@${domain}/mes/remoteEntry.js`,
        overview: `overview@${domain}/overview/remoteEntry.js`,
        cpcpk: `cpcpk@${domain}/cpcpk/remoteEntry.js`
        // ... keep all the rest of your remotes from old prod config
      },
    }),
  ],
}

module.exports = merge(common, prodConfig);

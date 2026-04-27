import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx"; // 1. 引入插件

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx({
      // 可选配置：开启对 .jsx 文件的支持
      include: /\.(js|jsx|ts|tsx)/,
    }),
  ],
  // 2. 确保 resolvers 正确
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".vue"],
  },
  base: "/GreenFlow-LowCode/",
});

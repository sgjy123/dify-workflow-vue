import tailwindThemeVarDefine from './src/themes/tailwind-theme-var-define';
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
...tailwindThemeVarDefine
      }
    },
  },
  plugins: [],
  // corePlugins: {
  //   preflight: false, // 禁用基础样式重置
  // },
}

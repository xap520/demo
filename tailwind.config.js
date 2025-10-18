module.exports = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {}
  },
  // 如果与全局 reset 冲突，可开启：
  // corePlugins: { preflight: false }
};

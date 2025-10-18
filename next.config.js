const path = require('path');
const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin();
const isDev = process.env.NODE_ENV === 'development';
const withPlugins = require('next-compose-plugins');
/* 
  是否运行在本地
  */
const runLocal = isDev || Boolean(process.env.NEXT_PUBLIC_LOCAL);
console.log(runLocal, 'cccccccccccccccccccccccccccccc');
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: runLocal
});
const withImages = require('next-images');

/**
 * @type {import('next').NextConfig}
 */

const nextConfig = {
  productionBrowserSourceMaps: runLocal,
  output: 'standalone',
  reactStrictMode: runLocal ? false : true,
  distDir: `build-${process.env.NEXT_PUBLIC_PLATFORM}`,

  images: {
    disableStaticImages: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**'
      },
      {
        protocol: 'http',
        hostname: '**'
      }
    ]
  },

  sassOptions: {
    includePaths: [
      path.join(__dirname, `./src/sassVariables/${process.env.NEXT_PUBLIC_PLATFORM}`)
    ],
    additionalData: `
      @import "index.scss";
      `
  },
  transpilePackages: ['antd-mobile'],
  cleanDistDir: true,
  async rewrites() {
    const baseApi = process.env.NEXT_PUBLIC_BASIC_API.replace(/\/$/, '');
    // 本地启动时接口代理
    // if (runLocal) {
    return [
      // // 代理带 locale 的接口
      // {
      //   source: '/:locale/v1/:path*',
      //   destination: `${baseApi}/v1/:path*`
      // },
      // // 代理不带 locale 的接口
      // {
      //   source: '/v1/:path*',
      //   destination: `${baseApi}/v1/:path*`
      // },
      ...['/aes/:path*', '/v1/:path*', '/v2/:path*', '/aes_agent/:path*'].map((source) => ({
        source, // 直接访问当前域名的api和mock api会冲突
        destination: `${process.env.NEXT_PUBLIC_BASIC_API + source}`
      })),
      ...['/redis/front/:path*'].map((source) => ({
        // 前端node服务请求前端redis服务器，部署时运维转发到对应的node服务地址
        source,
        destination: `${process.env.NEXT_PUBLIC_NODE_SERVICE + source}`
      }))
    ];
    // }
  },
  //  turbopack: true,
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, `./src`),
      '@images': path.resolve(
        __dirname,
        `./src/images/${process.env.NEXT_PUBLIC_PLATFORM}`
      ),
      '@constants': path.resolve(
        __dirname,
        `./src/constants/${process.env.NEXT_PUBLIC_PLATFORM}`
      ),
      '@themeVariable': path.resolve(
        __dirname,
        `./src/sassVariables/${process.env.NEXT_PUBLIC_PLATFORM}`
      )
    };
    
    // 确保WASM文件被正确复制
    config.plugins.push(
      new (require('copy-webpack-plugin'))({
        patterns: [
          {
            from: 'node_modules/@openim/wasm-client-sdk/assets/openIM.wasm',
            to: 'openIM.wasm'
          },
          {
            from: 'node_modules/@openim/wasm-client-sdk/assets/sql-wasm.wasm',
            to: 'sql-wasm.wasm'
          }
        ]
      })
    );
    
    return config;
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8'
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/'
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self'"
          }
        ]
      },
      {
        source: '/(.*)\\.wasm',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/wasm'
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          },
          {
            key: 'Content-Encoding',
            value: 'identity'
          }
        ]
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            // 允许从任何来源加载图片，并允许通过 Service Worker 处理
            value: ''
          }
        ]
      }
    ];
  },
  generateBuildId: async () => {
    // if (runLocal) {
    //   return String(new Date().getTime())
    // }
    return process.env.NEXT_PUBLIC_VERSION;
  }
};

module.exports = withPlugins(
  [
    [
      withImages,
      {
        // esModule: false,
      }
    ],
    [withPWA],
    [withNextIntl]
  ],
  nextConfig
);

// import tailwindcss from "@tailwindcss/vite";
import {
  excalidrawExportFonts,
  excalidrawExportFontsEsbuild,
} from './vite-plugins/excalidraw-export-fonts';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  runtimeConfig: {
    /** 阿里云百炼 API Key，仅服务端可读 */
    dashscopeApiKey: process.env.DASHSCOPE_API_KEY || '',
    /** 可选：业务空间 ID，设置后走专属域名 */
    dashscopeWorkspaceId: process.env.DASHSCOPE_WORKSPACE_ID || '',
    /** Breeze Blue API Key，仅服务端可读；页面也可临时填写 */
    breezeApiKey: process.env.BREEZE_API_KEY || '',
    /** Fish Audio API Key，仅服务端可读；页面也可临时填写 */
    fishApiKey: process.env.FISH_API_KEY || '',
    /**
     * 可选：Fish Audio API 根地址（默认 https://api.fish.audio）。
     * 国内直连超时时可填可访问的反向代理地址。
     */
    fishApiBase: process.env.FISH_API_BASE || '',
    /** GPT-SoVITS api_v2 默认地址（仅本机） */
    gptsovitsBaseUrl: process.env.GPTSOVITS_BASE_URL || 'http://127.0.0.1:9880',
    public: {
      /**
       * 构建/部署时间（ISO）。构建时写入；也可被 NUXT_PUBLIC_DEPLOYED_AT 覆盖。
       * 用于首页展示「最后部署时间」，方便确认校园部署是否生效。
       */
      deployedAt: process.env.NUXT_PUBLIC_DEPLOYED_AT || new Date().toISOString(),
    },
  },
  css: [
    '~/assets/css/main.css',
    '~/assets/css/ui.css',
    'animate.css',
    'element-plus/theme-chalk/dark/css-vars.css',
  ],
  app: {
    head: {
      title: 'Tool',
      htmlAttrs: {
        'data-theme': 'dark',
        class: 'dark',
      },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  vite: {
    // plugins: [tailwindcss()],
    plugins: [excalidrawExportFonts()],
    css: {
      preprocessorMaxWorkers: true, // Enable CSS preprocessing in Vite
      preprocessorOptions: {
        scss: {
          // additionalData: '@use "~/assets/_colors.scss" as *;',
        },
      },
    },
    resolve: {
      // 避免 pnpm 下 CodeMirror 各包解析到不同实例
      dedupe: ['@codemirror/state', '@codemirror/view'],
    },
    optimizeDeps: {
      // Prebundle so bare imports inside the package resolve in the browser.
      // Excluding it serves raw ESM with unresolved `onnxruntime-web` imports.
      include: [
        '@imgly/background-removal',
        'onnxruntime-web',
        'onnxruntime-web/webgpu',
        '@excalidraw/excalidraw',
        'react',
        'react-dom/client',
      ],
      // vue-codemirror 预构建会内联一份 @codemirror/state，与页面直接引用的实例冲突，
      // 排除后统一走源码解析，保证 CodeMirror 只有单实例
      exclude: ['vue-codemirror'],
      esbuildOptions: {
        plugins: [excalidrawExportFontsEsbuild()],
      },
    },
    assetsInclude: ['**/*.onnx', '**/*.wasm'],
  },

  modules: [
    // [
    //   "@pinia/nuxt",
    //   {
    //     autoImports: ["defineStore", "acceptHMRUpdate"],
    //   },
    // ],
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@element-plus/nuxt',
  ],

  routeRules: {
    '/image-to-icon': { redirect: '/image-convert' },
    '/image-to-icon/**': { redirect: '/image-convert' },
    // 桌面风格主页已设为默认首页，旧预览地址重定向到 /home
    '/tablet': { redirect: '/home' },
    // 二维码识别整页都在 ClientOnly 内，SSR 只输出加载占位、无实际收益。
    // 关闭该路由的 SSR，直接刷新与站内跳转走同一条客户端渲染路径。
    '/qr-reader': { ssr: false },
  },

  nitro: {
    // Edge TTS 的 Sec-MS-GEC v2 令牌依赖 BigInt 字面量与 64 位运算，
    // Nitro 默认的 es2019 目标会降级失败，显式提升到 Node 20。
    esbuild: {
      options: {
        target: 'node20',
      },
    },
    /** 令牌生成是纯计算，无需打包 Python 等外部资源 */
    externals: {
      inline: [],
    },
  },
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React 核心库
          'react-vendor': ['react', 'react-dom'],
          // 路由相关
          'router-vendor': ['react-router-dom'],
          // 状态管理和数据查询
          'state-vendor': ['@tanstack/react-query', 'zustand'],
          // UI 组件库
          'ui-vendor': ['@radix-ui/react-dropdown-menu', '@radix-ui/react-dialog', 'framer-motion'],
          // Markdown 处理（这些库比较大）
          'markdown-vendor': ['react-markdown', 'rehype-highlight', 'rehype-raw', 'remark-gfm'],
          // 代码高亮（优化后的highlight.js）
          'highlight-vendor': ['highlight.js'],
          // 图标库
          'icons-vendor': ['lucide-react'],
          // 网络请求
          'http-vendor': ['axios']
        }
      }
    },
    // 提高chunk大小警告阈值，因为我们已经做了合理的分割
    chunkSizeWarningLimit: 600
  }
})

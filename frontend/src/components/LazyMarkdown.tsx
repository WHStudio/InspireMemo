// 懒加载 Markdown 组件
import { lazy } from 'react'

export const LazyMarkdownRenderer = lazy(() => import('./MarkdownRenderer'))

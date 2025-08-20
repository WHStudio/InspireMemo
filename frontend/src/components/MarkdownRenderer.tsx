import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { ComponentType, ErrorInfo, ReactNode, Component, memo } from 'react'
import CodeHighlight from './CodeHighlight'

// 图片组件的 memo 版本，避免不必要的重新渲染
const MemoizedImage = memo(({ src, alt, title, ...rest }: any) => {
  if (!src) {
    return (
      <span className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm rounded">
        [缺少图片链接]
      </span>
    )
  }
  
  return (
    <img 
      src={src}
      alt={alt || ''}
      title={title}
      loading="lazy"
      decoding="async"
      className="max-w-full h-auto rounded-md shadow-sm"
      onError={(e) => {
        const target = e.target as HTMLImageElement
        target.style.display = 'none'
        const errorText = document.createElement('span')
        errorText.className = 'inline-block px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded'
        errorText.textContent = `[图片加载失败: ${alt || '无描述'}]`
        target.parentNode?.insertBefore(errorText, target.nextSibling)
      }}
      {...rest}
    />
  )
})

interface MarkdownRendererProps {
  children: string
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

// 错误边界组件，防止 Markdown 渲染错误崩溃整个页面
class MarkdownErrorBoundary extends Component<
  { children: ReactNode; fallback?: ComponentType<{ error?: Error }> },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode; fallback?: ComponentType<{ error?: Error }> }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('Markdown 渲染错误:', error, errorInfo)
  }

  componentDidUpdate(prevProps: { children: ReactNode }) {
    // 如果内容变化，重置错误状态，允许重新尝试渲染
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false, error: undefined })
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback
        return <FallbackComponent error={this.state.error} />
      }
      return (
        <div className="p-4 border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 rounded">
          <p className="text-amber-700 dark:text-amber-300 text-sm">
            ⚠️ Markdown 渲染遇到问题，请检查语法是否正确
          </p>
          {this.state.error && (
            <details className="mt-2">
              <summary className="text-xs text-amber-600 dark:text-amber-400 cursor-pointer">错误详情</summary>
              <pre className="text-xs mt-1 text-amber-600 dark:text-amber-400 whitespace-pre-wrap">
                {this.state.error.message}
              </pre>
            </details>
          )}
        </div>
      )
    }

    return this.props.children
  }
}

const MarkdownRenderer = ({ children }: MarkdownRendererProps) => {
  return (
    <MarkdownErrorBoundary>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm as any]} 
        rehypePlugins={[rehypeRaw as any]}
        components={{
          // 使用安全的代码高亮组件
          code(props) {
            const { children, className, ...rest } = props
            const match = /language-(\w+)/.exec(className || '')
            const language = match ? match[1] : undefined
            
            // 对于有语言标识的代码块（在 pre 标签内），使用高亮组件
            if (language) {
              return (
                <CodeHighlight 
                  language={language}
                  className={className}
                  {...rest}
                >
                  {String(children)}
                </CodeHighlight>
              )
            }
            
            // 行内代码 - ReactMarkdown 已经处理了反引号，直接使用 children
            return (
              <code className={`${className || ''} bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm font-mono`} {...rest}>
                {children}
              </code>
            )
          },
          // 安全的预格式化文本渲染
          pre(props) {
            const { children, ...rest } = props
            return (
              <pre 
                className="bg-gray-50 dark:bg-gray-800 rounded-md p-3 overflow-x-auto text-sm" 
                {...rest}
              >
                {children}
              </pre>
            )
          },
          // 图片渲染 - 使用 memo 组件避免重复渲染
          img: MemoizedImage,
          // 安全的链接渲染 - 在新标签页打开
          a(props) {
            const { href, children, ...rest } = props
            
            // 确保有有效的链接
            if (!href) {
              return <span {...rest}>{children}</span>
            }
            
            // 检查是否是外部链接
            const isExternal = href.startsWith('http://') || 
                              href.startsWith('https://') || 
                              href.startsWith('//') ||
                              href.startsWith('mailto:') ||
                              href.startsWith('tel:')
            
            // 检查是否是锚点链接（页面内导航）
            const isAnchor = href.startsWith('#')
            
            if (isAnchor) {
              // 页面内锚点链接，保持默认行为
              return (
                <a 
                  href={href} 
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                  {...rest}
                >
                  {children}
                </a>
              )
            }
            
            // 外部链接或任何其他链接，都在新标签页打开
            return (
              <a 
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
                title={isExternal ? `在新标签页打开: ${href}` : `打开链接: ${href}`}
                {...rest}
              >
                {children}
                {isExternal && (
                  <span className="inline-block ml-1 text-xs opacity-70">
                    ↗
                  </span>
                )}
              </a>
            )
          }
        }}
      >
        {children}
      </ReactMarkdown>
    </MarkdownErrorBoundary>
  )
}

export default MarkdownRenderer

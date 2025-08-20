import { useState, useEffect, useMemo } from 'react'
import MarkdownRenderer from './MarkdownRenderer'

interface DebouncedMarkdownRendererProps {
  children: string
  delay?: number
}

/**
 * 防抖的 Markdown 渲染器，用于实时预览
 * 避免用户快速输入时频繁重新渲染导致的性能问题和错误
 */
const DebouncedMarkdownRenderer = ({ 
  children, 
  delay = 150 // 减少延迟，提高响应性
}: DebouncedMarkdownRendererProps) => {
  const [debouncedContent, setDebouncedContent] = useState(children)

  // 防抖逻辑
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedContent(children)
    }, delay)

    return () => clearTimeout(timer)
  }, [children, delay])

  // 对于简单变化（如行内代码），立即渲染
  const shouldDebounce = useMemo(() => {
    // 如果内容很短或者只是添加了几个字符，不需要防抖
    if (children.length < 20) return false
    if (Math.abs(children.length - debouncedContent.length) < 5) return false
    return children !== debouncedContent
  }, [children, debouncedContent])

  // 如果正在防抖中，仍然显示最新内容，但无特殊标识
  return <MarkdownRenderer>{shouldDebounce ? children : debouncedContent}</MarkdownRenderer>
}

export default DebouncedMarkdownRenderer

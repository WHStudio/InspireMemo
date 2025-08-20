import { useEffect, useRef } from 'react'
import hljs from 'highlight.js/lib/core'
// 只导入常用的语言
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml' // HTML
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import yaml from 'highlight.js/lib/languages/yaml'

// 注册语言
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('js', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('ts', typescript)
hljs.registerLanguage('python', python)
hljs.registerLanguage('py', python)
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('md', markdown)
hljs.registerLanguage('css', css)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('sh', bash)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('yml', yaml)

interface CodeHighlightProps {
  children: string
  language?: string
  className?: string
}

/**
 * 安全的代码高亮组件
 * 只在代码块内容稳定且语法完整时才进行高亮处理
 */
const CodeHighlight = ({ children, language, className }: CodeHighlightProps) => {
  const codeRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!codeRef.current || !language) return

    try {
      // 检查代码是否看起来是完整的（简单启发式检查）
      const code = children.toString()
      
      // 对于 JSON，检查是否有配对的大括号
      if (language === 'json') {
        const openBraces = (code.match(/{/g) || []).length
        const closeBraces = (code.match(/}/g) || []).length
        if (openBraces > closeBraces) {
          // 不完整的 JSON，不进行高亮
          return
        }
      }

      // 对于其他语言，如果代码太短（可能还在输入），也不高亮
      if (code.trim().length < 3) {
        return
      }

      // 进行代码高亮
      if (hljs.getLanguage(language)) {
        const result = hljs.highlight(code, { language })
        if (codeRef.current) {
          codeRef.current.innerHTML = result.value
        }
      }
    } catch (error) {
      console.warn('代码高亮失败:', error)
      // 高亮失败时，显示原始代码
      if (codeRef.current) {
        codeRef.current.textContent = children.toString()
      }
    }
  }, [children, language])

  return (
    <code 
      ref={codeRef}
      className={`hljs ${className || ''}`}
      data-language={language}
    >
      {children}
    </code>
  )
}

export default CodeHighlight

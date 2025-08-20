import { Bold, Italic, Code, List, Heading, Quote, Sparkles, PenTool, Lightbulb, Telescope, Scissors, BookOpen, PencilLine, Target, BriefcaseBusiness, Languages, WandSparkles, MoreHorizontal } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useState } from 'react'
import { InputDialog } from './InputDialog'
import type { ButtonHTMLAttributes } from 'react'

interface Props {
  onCmd: (
    cmd:
      | 'bold'
      | 'italic'
      | 'code'
      | 'ul'
      | 'h2'
      | 'quote'
      | { type: 'ai'; mode: 'polish' | 'expand' | 'simplify' | 'summary' | 'academic' | 'business' | 'creative' | 'explain' | 'translate' | 'custom'; prompt?: string }
  ) => void
}

export function MarkdownToolbar({ onCmd }: Props) {
  const [customOpen, setCustomOpen] = useState(false)
  
  const Btn = (props: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button
      className="px-2 py-1 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 active:bg-neutral-200 active:scale-95 dark:hover:bg-neutral-900 flex-shrink-0"
      onMouseDown={(e) => e.preventDefault()}
      {...props}
    />
  )
  return (
    <div className="h-10 border-b border-neutral-200 dark:border-neutral-800 flex items-center px-2 gap-1">
      {/* 移动端优先显示的基础按钮 */}
      <div className="flex items-center gap-1">
        <Btn onClick={() => onCmd('bold')} title="粗体"><Bold size={16} /></Btn>
        <Btn onClick={() => onCmd('italic')} title="斜体"><Italic size={16} /></Btn>
        <Btn onClick={() => onCmd('code')} title="行内代码"><Code size={16} /></Btn>
      </div>
      
      {/* 桌面端显示更多按钮，移动端隐藏 */}
      <div className="hidden sm:flex items-center gap-1">
        <div className="w-px h-4 bg-neutral-200 dark:bg-neutral-800 mx-1" />
        <Btn onClick={() => onCmd('h2')} title="二级标题"><Heading size={16} /></Btn>
        <Btn onClick={() => onCmd('ul')} title="无序列表"><List size={16} /></Btn>
        <Btn onClick={() => onCmd('quote')} title="引用"><Quote size={16} /></Btn>
      </div>
      
      {/* 移动端的更多按钮菜单 */}
      <div className="sm:hidden">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="px-2 py-1 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 active:bg-neutral-200 active:scale-95 dark:hover:bg-neutral-900 flex-shrink-0" title="更多格式" onMouseDown={(e) => e.preventDefault()}>
              <MoreHorizontal size={16} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content className="min-w-[160px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd('h2')}>
              <Heading size={14} /> 二级标题
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd('ul')}>
              <List size={14} /> 无序列表
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd('quote')}>
              <Quote size={14} /> 引用
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
      
      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="px-3 py-1 rounded bg-gradient-to-r from-blue-500 to-purple-500 text-white transition-all duration-150 hover:brightness-105 hover:scale-[1.02] active:brightness-95 active:scale-[0.98] flex items-center gap-1 shadow-sm hover:shadow flex-shrink-0" title="AI 工具" onMouseDown={(e) => e.preventDefault()}>
              <Sparkles size={16} /> 
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content className="min-w-[200px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
            <DropdownMenu.Label className="px-2 py-1 text-xs opacity-60">文本改写</DropdownMenu.Label>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'polish' })}>
              <PencilLine size={14} /> 润色优化
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'expand' })}>
              <Telescope size={14} /> 扩充内容
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'simplify' })}>
              <Scissors size={14} /> 精简表达
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'summary' })}>
              <Target size={14} /> 总结要点
            </DropdownMenu.Item>
            
            <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
            <DropdownMenu.Label className="px-2 py-1 text-xs opacity-60">风格转换</DropdownMenu.Label>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'academic' })}>
              <BookOpen size={14} /> 学术规范
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'business' })}>
              <BriefcaseBusiness size={14} /> 商务正式
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'creative' })}>
              <PenTool size={14} /> 创意表达
            </DropdownMenu.Item>
            
            <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
            <DropdownMenu.Label className="px-2 py-1 text-xs opacity-60">内容辅助</DropdownMenu.Label>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'explain' })}>
              <Lightbulb size={14} /> 详细解释
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => onCmd({ type: 'ai', mode: 'translate' })}>
              <Languages size={14} /> 中英互译
            </DropdownMenu.Item>
            
            <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => setCustomOpen(true)}>
              <WandSparkles size={14} /> 自定义指令
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
        <InputDialog
          open={customOpen}
          onOpenChange={setCustomOpen}
          title="自定义指令"
          placeholder="在此描述你的需求..."
          onConfirm={(v) => {
            const prompt = v.trim()
            setCustomOpen(false)
            if (!prompt) return
            onCmd({ type: 'ai', mode: 'custom', prompt })
          }}
        />
      </div>
    </div>
  )
}

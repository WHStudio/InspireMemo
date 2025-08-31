import React, { useRef, useState, useEffect, lazy, Suspense, useCallback } from 'react'
import { useUIStore } from '@/stores/ui'
import { MarkdownToolbar } from './MarkdownToolbar'
import { useNoteStore } from '@/stores/note'
import { apiAIChat } from '@/api/endpoints'
import { copyText } from '@/utils/clipboard'
import { downloadBlob } from '@/utils/download'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Save, Download, Copy, Sparkles, BookDown, FileText, FileJson } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from '@/stores/toast'
import { useDebounceClick } from '@/hooks/useDebounceClick'

// 懒加载 Markdown 渲染器
const DebouncedMarkdownRenderer = lazy(() => import('./DebouncedMarkdownRenderer'))

export function EditorShell() {
  const { previewMode } = useUIStore()
  const note = useNoteStore((s) => s.current)
  const draft = useNoteStore((s) => s.draft)
  const setTitle = useNoteStore((s) => s.setTitle)
  const setContent = useNoteStore((s) => s.setContent)
  const save = useNoteStore((s) => s.save)
  const qc = useQueryClient()
  const title = note?.note_title ?? draft.title
  const content = note?.note_content ?? draft.content
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const titleInputRef = useRef<HTMLInputElement | null>(null)
  const [saving, setSaving] = useState(false)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiStartTime, setAiStartTime] = useState<number | null>(null)
  const [aiElapsed, setAiElapsed] = useState(0)
  const [vw, setVw] = useState<number>(() => (typeof window !== 'undefined' ? window.innerWidth : 1024))
  const debounceClick = useDebounceClick()

  // 执行保存操作
  const handleSave = useCallback(debounceClick(async () => {
    try {
      setSaving(true)
      const t = (title ?? '').trim()
      if (t.length === 0) { toast('标题不能为空', 'error'); return }
      if (t.length > 50) { toast('标题不应超过 50 个字符', 'error'); return }
      await save()
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['notes'] }),
        qc.invalidateQueries({ queryKey: ['notebooks'] })
      ])
      toast('已保存')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '保存失败'
      toast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }), [title, save, qc, debounceClick])

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // AI 计时器
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null
    if (aiBusy && aiStartTime) {
      timer = setInterval(() => {
        setAiElapsed(Date.now() - aiStartTime)
      }, 100) // 每100ms更新一次
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [aiBusy, aiStartTime])
  // 离开页面拦截：有未保存更改时提示
  const dirty = useNoteStore((s) => s.dirty)
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault()
        e.returnValue = ''
        return ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  // 键盘快捷键处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 检查是否在编辑器区域
      const target = e.target as HTMLElement
      const isInEditor = target === textareaRef.current || target === titleInputRef.current

      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'b':
            if (isInEditor && textareaRef.current) {
              e.preventDefault()
              wrapSelection('**', '**')
            }
            break
          case 's':
            e.preventDefault()
            handleSave()
            break
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleSave])

  const wrapSelection = (prefix: string, suffix = prefix) => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const before = content.slice(0, start)
    const sel = content.slice(start, end)
    const after = content.slice(end)
    const next = before + prefix + sel + suffix + after
    setContent(next)
    // 恢复选区
    requestAnimationFrame(() => {
      const pos = start + prefix.length + sel.length + suffix.length
      ta.setSelectionRange(pos, pos)
      ta.focus()
    })
  }

  const applyToolbar = debounceClick(async (
    cmd:
      | 'bold'
      | 'italic'
      | 'code'
      | 'ul'
      | 'h2'
      | 'quote'
      | { type: 'ai'; mode: 'polish' | 'expand' | 'simplify' | 'summary' | 'academic' | 'business' | 'creative' | 'explain' | 'translate' | 'custom'; prompt?: string }
  ) => {
    switch (cmd) {
      case 'bold':
        wrapSelection('**', '**'); break
      case 'italic':
        wrapSelection('*', '*'); break
      case 'code':
        wrapSelection('`', '`'); break
      case 'ul':
        wrapSelection('\n- ', '') ; break
      case 'h2':
        wrapSelection('\n## ', ''); break
      case 'quote':
        wrapSelection('\n> ', '') ; break
      default: {
        if (typeof cmd === 'object' && cmd.type === 'ai') {
        const ta = textareaRef.current
        if (!ta) break
        const start = ta.selectionStart
        const end = ta.selectionEnd
        const selected = content.slice(start, end)
        if (!selected) break
        const startTime = Date.now()
        setAiStartTime(startTime)
        setAiElapsed(0)
        setAiBusy(true)
        try {
          // 系统提示词
          const system = `你是智能写作助手Quill, 负责为InspireMemo AI笔记应用提供强大的智能文字处理能力, 提升文字的可读性与实用性。
          你的基本职责是, 对用户提供的一段文本执行**一种**指定的处理"模式"(一共10种: polish/expand/simplify/summary/academic/business/creative/explain/translate/custom)。
          请你牢记并严格执行以下基本原则和规范：
            1. 无废话原则：只允许直接输出处理后的正文, 不得输出额外的、无意义、未得到用户明确要求的：前后缀、解释、任务说明、免责声明或“已完成”等措辞。
            2. 排版与结构：除非"模式"另有要求, 你需要保留原有的Markdown/标题层级/列表/表格/行内公式/代码块与链接锚文本, 不得擅自改写代码与命令行内容。
            3. 忠实与克制：不得虚构数据、来源、实验结果或政策; 不得擅自添加未经证实的事实性信息; 不得随意改变时间、数值、专有名词与逻辑结论。
            4. 模式与任务：你需要明确当前处于的模式, 仔细理解任务需求和上下文背景, 严格遵守任务规定, 输出结果应当实用、准确、符合用户期望。
            5. 语言一致性：当不处于translate模式, 或者用户没有明确要求给出翻译时, 务必保持处理后的文字与原文的主要语言一致, 不得随意改动。
            6. 用户第一原则：注意, 以上几条原则存在例外：当且仅当处于custom模式时, 视为与用户直接进行交谈。你可能得到用户的具体指示, 请尽可能满足用户的需求。此外，你要优先使用用户输入的语言进行回复, 防止用户看不懂。`

          // 根据模式注入更详细的指令提示词
          const modeHint = cmd.mode === 'polish'
            ? `目标：在不改变原文含义的前提下, 优化语言表达, 提升语法、用词、逻辑衔接与流畅度。
              规则：
              1. 修正错别字、标点与时态搭配; 消除病句、冗词与重复表述。
              2. 优化词汇选择、句式结构与段落衔接, 使叙述自然、清晰、连贯。
              3. 长度相对原文小幅度波动; 不新增事实、不拓展内容, 保持原文的语言风格和语调。`
            : cmd.mode === 'expand'
              ? `目标：在原文基础上增加相关细节、解释说明或支撑论据, 丰富内容深度、表达与可读性。
                规则：
                1. 将篇幅扩展为原文的1.5~3倍, 保持逻辑连贯性, 确保新增内容与原文高度相关。
                2. 识别原文中可以展开的要点和概念, 通过举例、类比、场景化描述、步骤拆解、可选项等方式增加信息密度; 
                3. 添加具体例子、数据支撑或详细解释, 补充相关背景信息或延伸思考, 但是必须避免伪造事实。
                4. 允许增加小标题与分点, 但保留整体结构与关键信息。`
              : cmd.mode === 'simplify'
                ? `目标：在保留核心信息的前提下压缩篇幅, 删除冗余内容, 使表达更加简洁有力。
                  规则：
                  1. 将篇幅压缩到原文的30~50%, 对于高度技术性文本, 可放宽到≤70%。
                  2. 识别并去除赘语、重复与无关细节; 合并相似观点, 避免内容重叠; 保留论点、证据/数据、结论与限制条件。
                  3. 优先使用短句与要点列表; 保持术语与数值的准确无误; 保留所有关键信息点, 不遗漏重要内容。
                  4. 原有层级与锚点应仍可对齐, 确保标题/编号不乱序。`
                : cmd.mode === 'summary'
                  ? `目标：提炼关键信息, 形成结构化的要点总结, 便于快速浏览与复用。
                    规则：
                    1. 识别文本的主要论点、结论和关键信息, 以条目式或分段式呈现。较长文本给出 5~9 条要点; 较短文本 3~7 条。
                    2. 每条要点聚焦一个信息单元, 优先包含：核心结论、关键数据/条件、风险/限制、下一步（如果文本中包含）。
                    3. 确保要点覆盖原文的核心内容, 不得外推、不臆测; 可在末尾额外写一行概括。
                    4. 保留必要的专有名词、日期与数值。`
                  : cmd.mode === 'academic'
                    ? `目标：将文本调整为符合学术写作规范的风格与规范化表达。
                      规则：
                      1. 使用正式、客观的学术语言风格, 语体客观、克制, 使用学术衔接词（然而/此外/因此/据此）, 避免口语化与绝对化。
                      2. 严禁虚构参考文献; 保留原有引文格式（如 [1]、APA/MLA 等）。缺失但明显需要引用之处标注【引文待补】。
                      3. 统一术语、符号与单位; 量化不确定性（“可能/大约/在…范围内”）。
                      4. 加强逻辑论证结构, 明确论点和论据关系, 可做轻度结构化（动机→方法→结果→讨论）, 但不得改变研究结论或数据含义。`
                    : cmd.mode === 'business'
                      ? `目标：面向邮件/提案/报告等商务场景, 形成专业、清晰、可执行的文本, 适合商务场合的正式表达, 但不要改变语言。
                        规则：
                        1. 开头一句点明目的或请求; 正文分段或列表呈现背景→要点→行动项/里程碑→依赖与风险（若原文包含）。
                        2. 使用专业、正式的商务语言, 用词克制、礼貌且直接; 去除口语与情绪化表达; 不得新增承诺或政策。
                        3. 突出关键信息和行动要点, 关注数值、日期、SLA、范围等硬信息的准确传达。
                        4. 结构清晰, 层次分明, 便于商务沟通, 如涉及建议或请求, 表达应当得体且有说服力。`
                      : cmd.mode === 'creative'
                        ? `目标：激发创意思维, 在不改变核心信息的前提下进行风格化与形象化改写。
                          规则：
                          1. 允许使用隐喻、设问、意象、场景化、节奏变化、适度押韵等修辞, 但需要避免晦涩与堆砌。
                          2. 使用更具感染力和想象力的词汇, 采用更加生动、有趣的表达方式, 句式与节奏疏密有致, 营造语言美感。
                          3. 保持内容准确性, 不因创意而失真, 不得改变事实与立场; 敏感内容用更安全的隐喻替代直述。
                          4. 保留原有结构与关键信息锚点（标题/列表等）, 不影响信息传达的清晰性。`
                        : cmd.mode === 'explain'
                          ? `目标：对原文进行深入阐释, 解释概念、背景和逻辑关系, 为用户提供可理解的说明与背景信息, 降低理解门槛。
                            规则：
                            1. 识别原文中需要解释的概念、术语或观点, 采用分步骤与术语释义, 用因果链讲清缘由。
                            2. 提供清晰的定义、背景信息和具体说明, 可以给出合适的示例/类比, 对公式/代码可逐行或逐段注释。
                            3. 确保解释全面而有条理, 如信息不足, 明确说明假设或未知边界, 不引入未经给出的事实作为断言。
                            4. 允许扩展到原文的 2~4 倍, 但需要保持结构清晰、段落紧凑。`
                          : cmd.mode === 'translate'
                            ? `目标：在中英文之间进行高质量互译, 准确、流畅、忠实、自然。
                              规则：
                              1. 自动识别源语言, 转换为另一语种, 准确传达原文的完整意思和语调。
                              2. 使用目标语言的自然表达习惯, 注意文化差异, 适当进行本土化处理, 避免直译痕迹。
                              3. 严格保留原文格式：Markdown/标题/列表/表格/行内公式/代码/链接/占位符与变量名等一律保留原样, 不翻译代码与命令。
                              4. 专有名词与品牌优先保留原文, 如需音译, 则首次需以“译名（原文）”呈现。
                              5. 数字、日期与单位按目标语习惯转换（如 2025-08-19 ↔ August 19, 2025; 千位分隔与小数点符合目标语规则）。
                              6. 文体对齐：学术即正式克制, 商务即专业简洁, 日常即自然口语, 避免逐句生硬对译。`
                            : `用户自定义的指令：${cmd.prompt}`
          
          const prompt = `${system}\n\n注意, 当前处于${cmd.mode}模式, 你需要遵循：\n\n${modeHint}\n\n下面是需要进行处理的文字内容：\n${selected}`
          const { ai_message } = await apiAIChat({ user_message: prompt })
          
          // 将 AI 返回文本插入到被选中文段的「下方」, 不覆盖原文
          const before = content.slice(0, end)
          const after = content.slice(end)
          const insertion = `\n\n${ai_message}`
          const next = before + insertion + after
          setContent(next)
          requestAnimationFrame(() => {
            const posStart = end
            const posEnd = end + insertion.length
            ta.setSelectionRange(posStart, posEnd)
            ta.focus()
          })
          toast(`AI 已完成任务`)
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : 'AI 调用失败'
          toast(msg, 'error')
        } finally {
          setAiBusy(false)
          setAiStartTime(null)
          setAiElapsed(0)
        }
        }
        break
      }
    }
  })

  const editor = (
    <div className="h-full flex flex-col">
      <div className="flex items-center">
        <MarkdownToolbar onCmd={applyToolbar} />
        <div className="ml-auto pr-2 flex items-center gap-1">
          <button title="复制" className="p-2 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 active:bg-neutral-200 active:scale-95 dark:hover:bg-neutral-900" onClick={debounceClick(() => {
            copyText(`# ${title}\n\n${content}`)
            toast('已复制')
          })}>
            <Copy size={16} />
          </button>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button title="导出" className="p-2 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 active:bg-neutral-200 active:scale-95 dark:hover:bg-neutral-900">
                <Download size={16} />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content className="min-w-[180px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
              <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={debounceClick(() => {
                downloadBlob(`${title || '未命名'}.md`, `# ${title}\n\n${content}`)
                toast('导出成功')
              })}>
                <BookDown size={16} />
                导出为 Markdown
              </DropdownMenu.Item>
              <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={debounceClick(() => {
                downloadBlob(`${title || '未命名'}.txt`, `# ${title}\n\n${content}`)
                toast('导出成功')
              })}>
                <FileText size={16} />
                导出为 TXT
              </DropdownMenu.Item>
              <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={debounceClick(() => {
                downloadBlob(`${title || '未命名'}.json`, JSON.stringify({ title, content, notebook_uuid: note?.notebook_uuid, updated_at: note?.updated_at }, null, 2), 'application/json')
                toast('导出成功')
              })}>
                <FileJson size={16} />
                导出为 JSON
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
          <button
            title="保存 (Ctrl+S)"
            disabled={saving}
            className={`p-2 rounded bg-brand text-white hover:brightness-105 active:brightness-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2`}
            onClick={handleSave}
          >
            {saving ? (
              <span className="inline-block h-[16px] w-[16px] rounded-full border-2 border-white/70 border-t-transparent animate-spin" />
            ) : (
              <Save size={16} />
            )}
          </button>
        </div>
      </div>
      {aiBusy && (
        <div className="mx-3 mb-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-m px-4 py-3 inline-flex items-center gap-2">
          <Sparkles size={20} className="animate-pulse" /> 
          <span className="font-medium">
            AI 正在思考, 很快就好… ({(aiElapsed / 1000).toFixed(1)}s)
          </span>
        </div>
      )}
      <input
        className="text-2xl font-semibold bg-transparent outline-none px-3 py-2"
        ref={titleInputRef}
        value={title}
        maxLength={50}
        onChange={(e) => setTitle(e.target.value.slice(0, 50))}
        onBlur={() => {
          // 简单前端校验：标题长度 1~50
          const t = (title ?? '').trim()
          if (t.length === 0) toast('标题不能为空', 'error')
          if (t.length > 50) toast('标题不应超过 50 个字符', 'error')
        }}
      />
      <textarea
        className="flex-1 bg-transparent outline-none px-3 py-2 resize-none leading-7"
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onMouseDown={(e) => {
          // 避免 toolbar 点击导致选区丢失：阻止 toolbar 按钮默认抢焦点已在 Toolbar 内处理
        }}
        onFocus={(e) => {
          // 不强制移动光标到末尾, 保留用户选区
        }}
      />
    </div>
  )

  const preview = (
    <div className="prose dark:prose-invert max-w-none h-full overflow-auto px-4 py-3">
      <Suspense fallback={
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-gray-500">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
            <span>加载预览...</span>
          </div>
        </div>
      }>
        <DebouncedMarkdownRenderer>
          {content}
        </DebouncedMarkdownRenderer>
      </Suspense>
    </div>
  )

  const isNarrow = vw < 768
  if (previewMode === 'none') return editor
  if (previewMode === 'preview') return preview
  if (previewMode === 'split' && isNarrow) return editor
  return (
    <div className="grid grid-cols-2 h-full">
      <div className="border-r border-neutral-200 dark:border-neutral-800">{editor}</div>
      <div>{preview}</div>
    </div>
  )
}

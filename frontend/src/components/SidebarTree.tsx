import { useNotes } from '@/hooks/useNotes'
import { useNotebooks } from '@/hooks/useNotebooks'
import { useUIStore } from '@/stores/ui'
import { useNoteStore } from '@/stores/note'
import { FileText, Folder, FolderOpen, MoreHorizontal } from 'lucide-react'
import { apiDeleteNotebook, apiDeleteNote, apiUpdateNotebook, apiUpdateNote, apiGetNote } from '@/api/endpoints'
import { useQueryClient } from '@tanstack/react-query'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useState } from 'react'
import { InputDialog } from './InputDialog'
import { motion, AnimatePresence } from 'framer-motion'
import { ConfirmDialog } from './ConfirmDialog'
import { toast } from '@/stores/toast'
import { useDebounceClick } from '@/hooks/useDebounceClick'

interface SidebarTreeProps {
  isMobile?: boolean
}

export function SidebarTree({ isMobile = false }: SidebarTreeProps) {
  const { data: notesData } = useNotes()
  const { data: nbData } = useNotebooks()
  const { sidebarExpanded, toggleFolder, search } = useUIStore()
  const loadNote = useNoteStore((s) => s.loadNote)
  const dirty = useNoteStore((s) => s.dirty)
  const [confirmSwitch, setConfirmSwitch] = useState<{ open: boolean; nextUuid?: string }>()
  const debounceClick = useDebounceClick()
  const safeLoadNote = async (uuid: string) => {
    if (dirty) {
      setConfirmSwitch({ open: true, nextUuid: uuid })
      return
    }
    await loadNote(uuid)
  }
  const currentNote = useNoteStore((s) => s.current)
  const qc = useQueryClient()

  const notes = notesData?.list ?? []
  const notebooks = nbData?.list ?? []

  const filteredNotes = notes.filter((n) => n.note_title.toLowerCase().includes(search.toLowerCase()))
  const grouped = new Map<string, typeof filteredNotes>()
  for (const n of filteredNotes) {
    const key = n.notebook_uuid || '__none__'
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(n)
  }

  const noneList = grouped.get('__none__') ?? []

  const [dlgRenameOpen, setDlgRenameOpen] = useState<{ open: boolean, uuid?: string, name?: string }>({ open: false })
  const [noteRename, setNoteRename] = useState<{ open: boolean; uuid?: string; title?: string }>({ open: false })

  const renameNotebook = debounceClick(async (uuid: string, oldName: string, name: string) => {
    const n = name.trim()
    if (!n || n === oldName) return
    if (n.length > 20) { toast('名称不应超过 20 个字符', 'error'); return }
    try {
      await apiUpdateNotebook(uuid, { notebook_name: n })
      await qc.invalidateQueries({ queryKey: ['notebooks'] })
      toast('已重命名')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '重命名失败'
      toast(msg, 'error')
    }
  })

  const [confirmDeleteNotebook, setConfirmDeleteNotebook] = useState<{ open: boolean; uuid?: string }>({ open: false })
  const deleteNotebook = debounceClick(async (uuid: string) => {
    if (!uuid) { toast('无效的笔记本 ID', 'error'); return }
    try {
      await apiDeleteNotebook(uuid)
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['notebooks'] }),
        qc.invalidateQueries({ queryKey: ['notes'] })
      ])
      toast('笔记本已删除')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '删除失败'
      toast(msg, 'error')
    }
  })

  const [confirmDeleteNote, setConfirmDeleteNote] = useState<{ open: boolean; uuid?: string }>({ open: false })
  const deleteNote = debounceClick(async (uuid: string) => {
    if (!uuid) { toast('无效的笔记 ID', 'error'); return }
    try {
      await apiDeleteNote(uuid)
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['notes'] }),
        qc.invalidateQueries({ queryKey: ['notebooks'] })
      ])
      toast('笔记已删除')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '删除失败'
      toast(msg, 'error')
    }
  })

  const doRenameNote = debounceClick(async (uuid: string, newTitle: string) => {
  const title = newTitle.trim()
  if (!title) { toast('标题不能为空', 'error'); return }
  if (title.length > 50) { toast('标题不应超过 50 个字符', 'error'); return }
    // 获取当前笔记快照（优先使用 store 中的数据，否则请求详情）
    const snapshot = currentNote?.note_uuid === uuid ? currentNote : await apiGetNote(uuid)
    if (!snapshot) {
      toast('无法获取笔记内容，稍后再试', 'error')
      return
    }
    try {
      await apiUpdateNote(uuid, {
        note_title: title,
        note_content: snapshot.note_content ?? '',
        notebook_uuid: snapshot.notebook_uuid ?? ''
      })
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['notes'] }),
        qc.invalidateQueries({ queryKey: ['notebooks'] })
      ])
      if (currentNote?.note_uuid === uuid) {
        await loadNote(uuid)
      }
      toast('已重命名')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '重命名失败'
      toast(msg, 'error')
    }
  })

  const moveNoteTo = debounceClick(async (uuid: string, notebook_uuid: string) => {
    // 获取当前笔记快照（优先使用 store 中的数据，否则请求详情）
    const snapshot = currentNote?.note_uuid === uuid ? currentNote : await apiGetNote(uuid)
    if (!snapshot) {
      toast('无法获取笔记内容，稍后再试', 'error')
      return
    }
    await apiUpdateNote(uuid, {
      note_title: snapshot.note_title,
      note_content: snapshot.note_content ?? '',
      notebook_uuid
    })
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['notes'] }),
      qc.invalidateQueries({ queryKey: ['notebooks'] })
    ])
    if (currentNote?.note_uuid === uuid) {
      await loadNote(uuid)
    }
    toast('已移动')
  })

  return (
    <div className="text-sm">
      {noneList.length > 0 && (
        <div className="px-2 py-1">
          <div className="text-xs uppercase text-neutral-500 mb-1 px-1">未分类</div>
          {noneList.map((n) => (
            <div key={n.note_uuid} className="flex items-center min-w-0 px-1 group">
              <button className={`group/item flex-1 min-w-0 text-left px-2 py-1 rounded transition-all duration-150 ease-out transform hover:bg-neutral-100 hover:scale-[1.005] active:bg-neutral-200 dark:hover:bg-neutral-900 flex items-center gap-2 ${currentNote?.note_uuid === n.note_uuid ? 'bg-blue-50 dark:bg-blue-950 border-blue-500' : ''}`} onClick={() => safeLoadNote(n.note_uuid)}>
                <span className="shrink-0 transition-transform duration-150 group-hover/item:scale-105"><FileText size={16} /></span>
                <span className="truncate block">{n.note_title}</span>
              </button>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className={`p-1 rounded transition-all duration-150 active:bg-neutral-200 active:scale-95 dark:active:bg-neutral-900 ${
                    isMobile 
                      ? 'opacity-100' 
                      : 'hover:bg-neutral-100 hover:scale-105 dark:hover:bg-neutral-900 opacity-0 group-hover:opacity-100'
                  }`} title="更多">
                    <MoreHorizontal size={16} />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Content className="min-w-[180px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
                  <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => setNoteRename({ open: true, uuid: n.note_uuid, title: n.note_title })}>重命名</DropdownMenu.Item>
                  <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
                  <DropdownMenu.Label className="px-2 py-1 text-xs opacity-60">移动到</DropdownMenu.Label>
                  {/* 只有当笔记不在未分类时才显示移动到未分类选项 */}
                  {n.notebook_uuid !== '' && (
                    <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => moveNoteTo(n.note_uuid, '')}>未分类</DropdownMenu.Item>
                  )}
                  {/* 只显示不是当前笔记本的选项 */}
                  {notebooks.filter(nb => nb.notebook_uuid !== n.notebook_uuid).map((nb) => (
                    <DropdownMenu.Item key={nb.notebook_uuid} className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => moveNoteTo(n.note_uuid, nb.notebook_uuid)}>
                      {nb.notebook_name}
                    </DropdownMenu.Item>
                  ))}
                  <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
                    <DropdownMenu.Item className="px-2 py-1 text-red-600 rounded hover:bg-red-50 dark:hover:bg-red-950" onSelect={() => setConfirmDeleteNote({ open: true, uuid: n.note_uuid })}>删除</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Root>
            </div>
          ))}
        </div>
      )}

      {notebooks.map((nb) => {
        const open = sidebarExpanded[nb.notebook_uuid] ?? false
        const list = grouped.get(nb.notebook_uuid) ?? []
        return (
          <div key={nb.notebook_uuid} className="px-2 py-1">
            <div className="w-full flex items-center gap-2 px-1 py-1 group">
              <span className="text-xs opacity-60 shrink-0 transition-all duration-150" title="笔记数">{list.length}</span>
              <button className="flex-1 flex items-center gap-2 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-[1.005] dark:hover:bg-neutral-900 whitespace-nowrap px-1 py-1 text-left" onClick={() => toggleFolder(nb.notebook_uuid)}>
                <span className={`transition-transform duration-200 ${open ? 'rotate-0' : ''}`}>
                  {open ? <FolderOpen size={16} /> : <Folder size={16} />}
                </span>
                <span className="min-w-0 truncate">{nb.notebook_name}</span>
              </button>
              <div className="shrink-0">
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className={`px-2 py-1 text-xs rounded transition-all duration-150 active:bg-neutral-200 active:scale-95 dark:active:bg-neutral-900 ${
                    isMobile 
                      ? 'opacity-100' 
                      : 'hover:bg-neutral-100 hover:scale-105 dark:hover:bg-neutral-900 opacity-0 group-hover:opacity-100'
                  }`} title="更多">
                    <MoreHorizontal size={14} />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Content className="min-w-[160px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
                  <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => setDlgRenameOpen({ open: true, uuid: nb.notebook_uuid, name: nb.notebook_name })}>重命名</DropdownMenu.Item>
                  <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
                  <DropdownMenu.Item className="px-2 py-1 text-red-600 rounded hover:bg-red-50 dark:hover:bg-red-950" onSelect={() => setConfirmDeleteNotebook({ open: true, uuid: nb.notebook_uuid })}>删除</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Root>
              </div>
            </div>
            <InputDialog
              open={dlgRenameOpen.open && dlgRenameOpen.uuid === nb.notebook_uuid}
              onOpenChange={(o) => setDlgRenameOpen({ open: o, uuid: nb.notebook_uuid, name: nb.notebook_name })}
              title="重命名笔记本"
              placeholder="输入新的名称（最多20字符）"
              defaultValue={nb.notebook_name}
              maxLength={20}
              onConfirm={(v) => { setDlgRenameOpen({ open: false }); renameNotebook(nb.notebook_uuid, nb.notebook_name, v) }}
            />
            <AnimatePresence>
              {open && list.length > 0 && (
                <motion.div 
                  className="ml-6"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  style={{ overflow: 'hidden' }}
                >
                  {list.map((n) => (
                    <div key={n.note_uuid} className="flex items-center min-w-0 px-1 group">
                      <button className={`group/item flex-1 min-w-0 text-left px-2 py-1 rounded transition-all duration-150 ease-out transform hover:bg-neutral-100 hover:scale-[1.005] dark:hover:bg-neutral-900 flex items-center gap-2 ${currentNote?.note_uuid === n.note_uuid ? 'bg-blue-50 dark:bg-blue-950 border-blue-500' : ''}`} onClick={() => safeLoadNote(n.note_uuid)}>
                        <span className="shrink-0 transition-transform duration-150 group-hover/item:scale-105"><FileText size={16} /></span>
                        <span className="truncate block">{n.note_title}</span>
                      </button>
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <button className={`p-1 rounded transition-all duration-200 active:bg-neutral-200 active:scale-95 dark:active:bg-neutral-900 ${
                            isMobile 
                              ? 'opacity-100' 
                              : 'hover:bg-neutral-100 hover:scale-110 dark:hover:bg-neutral-900 opacity-0 group-hover:opacity-100'
                          }`} title="更多">
                            <MoreHorizontal size={16} />
                          </button>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Content className="min-w-[160px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
                        <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => setNoteRename({ open: true, uuid: n.note_uuid, title: n.note_title })}>重命名</DropdownMenu.Item>
                        <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
                        <DropdownMenu.Label className="px-2 py-1 text-xs opacity-60">移动到</DropdownMenu.Label>
                        {/* 当前在笔记本中的笔记可以移动到未分类 */}
                        <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => moveNoteTo(n.note_uuid, '')}>未分类</DropdownMenu.Item>
                        {/* 只显示不是当前笔记本的选项 */}
                        {notebooks.filter(nb2 => nb2.notebook_uuid !== nb.notebook_uuid).map((nb2) => (
                          <DropdownMenu.Item key={nb2.notebook_uuid} className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onSelect={() => moveNoteTo(n.note_uuid, nb2.notebook_uuid)}>
                            {nb2.notebook_name}
                          </DropdownMenu.Item>
                        ))}
                        <DropdownMenu.Separator className="h-px my-1 bg-neutral-200 dark:bg-neutral-800" />
                        <DropdownMenu.Item className="px-2 py-1 text-red-600 rounded hover:bg-red-50 dark:hover:bg-red-950" onSelect={() => setConfirmDeleteNote({ open: true, uuid: n.note_uuid })}>删除</DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Root>
                  </div>
                ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
      {/* 全局删除确认弹窗（避免某些情况下弹不出或越级关闭） */}
      <ConfirmDialog
        open={confirmDeleteNotebook.open}
        onOpenChange={(o) => setConfirmDeleteNotebook({ open: o })}
        title="删除笔记本"
        description="删除后将取消关联其中的笔记（不会删除笔记），确认继续吗？"
        destructive
        onConfirm={() => {
          const uuid = confirmDeleteNotebook.uuid
          setConfirmDeleteNotebook({ open: false })
          if (uuid) deleteNotebook(uuid)
        }}
      />
      <ConfirmDialog
        open={confirmDeleteNote.open}
        onOpenChange={(o) => setConfirmDeleteNote({ open: o })}
        title="删除笔记"
        description="该操作不可撤销，确认删除该笔记吗？"
        destructive
        onConfirm={() => {
          const uuid = confirmDeleteNote.uuid
          setConfirmDeleteNote({ open: false })
          if (uuid) deleteNote(uuid)
        }}
      />
      <ConfirmDialog
        open={!!confirmSwitch?.open}
        onOpenChange={(o) => setConfirmSwitch((s) => (s ? { ...s, open: o } : { open: o }))}
        title="切换笔记"
        description="当前有未保存的更改，切换后可能丢失。确认继续吗？"
        onConfirm={async () => {
          const next = confirmSwitch?.nextUuid
          setConfirmSwitch({ open: false, nextUuid: undefined })
          if (next) await loadNote(next)
        }}
      />
      {/* 笔记重命名弹窗（美化版） */}
      <InputDialog
        open={noteRename.open}
        onOpenChange={(o) => setNoteRename((s) => ({ ...s, open: o }))}
        title="重命名笔记"
        placeholder="输入新的标题（最多50字符）"
        defaultValue={noteRename.title}
        maxLength={50}
        onConfirm={(v) => {
          const uuid = noteRename.uuid
          setNoteRename({ open: false })
          if (!uuid) return
          doRenameNote(uuid, v)
        }}
      />
    </div>
  )
}

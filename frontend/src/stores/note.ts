import { create } from 'zustand'
import { apiCreateNote, apiGetNote, apiUpdateNote, Note } from '@/api/endpoints'

type NoteState = {
  current?: Note
  loading: boolean
  draft: { title: string; content: string; notebook_uuid?: string }
  dirty: boolean
  setCurrent: (note: Note | undefined) => void
  loadNote: (uuid: string) => Promise<void>
  createNewNote: () => void
  setTitle: (title: string) => void
  setContent: (content: string) => void
  save: () => Promise<void>
}

export const useNoteStore = create<NoteState>((set, get) => ({
  current: undefined,
  loading: false,
  draft: { title: '', content: '', notebook_uuid: '' },
  dirty: false,
  setCurrent: (current) => set({ current }),
  loadNote: async (uuid: string) => {
    set({ loading: true })
    try {
      const note = await apiGetNote(uuid)
      set({ current: note, draft: { title: '', content: '', notebook_uuid: note.notebook_uuid }, dirty: false })
    } finally {
      set({ loading: false })
    }
  },
  createNewNote: () => {
    // 切换到草稿编辑，不立即创建服务器记录
    set({ current: undefined, draft: { title: '', content: '', notebook_uuid: '' }, dirty: false })
  },
  setTitle: (title) => {
    const cur = get().current
    if (cur) {
      set({ current: { ...cur, note_title: title }, dirty: true })
    } else {
      set((s) => ({ draft: { ...s.draft, title }, dirty: true }))
    }
  },
  setContent: (content) => {
    const cur = get().current
    if (cur) {
      set({ current: { ...cur, note_content: content }, dirty: true })
    } else {
      set((s) => ({ draft: { ...s.draft, content }, dirty: true }))
    }
  },
  save: async () => {
    const cur = get().current
    if (cur) {
      await apiUpdateNote(cur.note_uuid, {
        note_title: cur.note_title,
        note_content: cur.note_content ?? '',
        notebook_uuid: cur.notebook_uuid ?? ''
      })
      set({ dirty: false })
      return
    }
    // 当前无笔记 -> 以草稿创建
    const { title, content, notebook_uuid } = get().draft
    const created = await apiCreateNote({ note_title: title || '无标题笔记', note_content: content || '', notebook_uuid: notebook_uuid || '' })
    await get().loadNote(created.note_uuid)
    set({ dirty: false })
  }
}))

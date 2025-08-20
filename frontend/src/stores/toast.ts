import { create } from 'zustand'

type ToastType = 'success' | 'error'
type ToastItem = { id: number; text: string; type: ToastType }

type ToastState = {
  items: ToastItem[]
  push: (text: string, type?: ToastType, ms?: number) => void
  remove: (id: number) => void
}

let idSeq = 1

export const useToastStore = create<ToastState>((set, get) => ({
  items: [],
  push: (text: string, type: ToastType = 'success', ms = 2200) => {
    const id = idSeq++
    set((s) => ({ items: [...s.items, { id, text, type }] }))
    if (ms > 0) {
      setTimeout(() => get().remove(id), ms)
    }
  },
  remove: (id: number) => set((s) => ({ items: s.items.filter((t) => t.id !== id) }))
}))

export const toast = (text: string, type?: ToastType, ms?: number) => useToastStore.getState().push(text, type, ms)

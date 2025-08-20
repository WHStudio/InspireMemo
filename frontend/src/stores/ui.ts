import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  previewMode: 'none' | 'split' | 'preview'
  sidebarExpanded: Record<string, boolean>
  search: string
  setSidebarOpen: (v: boolean) => void
  setPreviewMode: (v: UIState['previewMode']) => void
  toggleFolder: (uuid: string) => void
  setSearch: (kw: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  previewMode: 'split',
  sidebarExpanded: {},
  search: '',
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  setPreviewMode: (v) => set({ previewMode: v }),
  toggleFolder: (uuid) => set((s) => ({ sidebarExpanded: { ...s.sidebarExpanded, [uuid]: !s.sidebarExpanded[uuid] } })),
  setSearch: (kw) => set({ search: kw })
}))

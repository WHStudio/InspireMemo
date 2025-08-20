import { useUIStore } from '@/stores/ui'
import { useNoteStore } from '@/stores/note'
import { Menu, PanelRight, Split, Eye } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function Topbar() {
  const { sidebarOpen, setSidebarOpen, setPreviewMode, previewMode } = useUIStore()
  const dirty = useNoteStore((s) => s.dirty)
  const nav = useNavigate()
  return (
    <div className="h-12 border-b border-neutral-200 dark:border-neutral-800 flex items-center px-3 gap-2">
      <button 
        className={`p-2 rounded transition-all duration-150 ease-out transform hover:scale-[1.02] active:scale-[0.98] ${
          sidebarOpen 
            ? 'bg-neutral-200 dark:bg-neutral-800 shadow-sm' 
            : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
        }`} 
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={18} />
      </button>
      <div className="ml-auto flex items-center gap-1">
        <button 
          className={`p-2 rounded transition-all duration-150 ease-out transform hover:scale-[1.02] active:scale-[0.98] ${
            previewMode === 'none' 
              ? 'bg-neutral-200 dark:bg-neutral-800 shadow-sm' 
              : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`} 
          onClick={() => setPreviewMode('none')} 
          title="编辑模式"
        >
          <PanelRight size={18} />
        </button>
        <button 
          className={`p-2 rounded transition-all duration-150 ease-out transform hover:scale-[1.02] active:scale-[0.98] hidden sm:inline-flex ${
            previewMode === 'split' 
              ? 'bg-neutral-200 dark:bg-neutral-800 shadow-sm' 
              : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`} 
          onClick={() => setPreviewMode('split')} 
          title="分屏模式"
        >
          <Split size={18} />
        </button>
        <button 
          className={`p-2 rounded transition-all duration-150 ease-out transform hover:scale-[1.02] active:scale-[0.98] ${
            previewMode === 'preview' 
              ? 'bg-neutral-200 dark:bg-neutral-800 shadow-sm' 
              : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`} 
          onClick={() => setPreviewMode('preview')} 
          title="预览模式"
        >
          <Eye size={18} />
        </button>
      </div>
    </div>
  )
}

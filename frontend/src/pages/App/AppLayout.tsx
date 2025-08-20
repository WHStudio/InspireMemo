import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/Sidebar'
import { Topbar } from '@/components/Topbar'
import { EditorShell } from '@/components/EditorShell'
import { Toasts } from '@/components/Toasts'

export function AppLayout() {
  return (
    <div className="h-screen flex flex-col">
      <Topbar />
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <Sidebar />
        <main className="absolute inset-0 overflow-auto">
          {/* 初期直接放编辑器占位，后续接入路由/列表 */}
          <EditorShell />
          <Outlet />
        </main>
  <Toasts />
      </div>
    </div>
  )
}

export default AppLayout

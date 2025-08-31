import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore } from '@/stores/ui'
import { Plus, Search, Settings, FolderTree, SquarePen, Notebook, LogOut, KeyRound, Eye, EyeOff, X, CircleUserRound } from 'lucide-react'
import { useNoteStore } from '@/stores/note'
import { useNavigate } from 'react-router-dom'
import { useProfile } from '@/hooks/useProfile'
import { SidebarTree } from './SidebarTree'
import { useQueryClient } from '@tanstack/react-query'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useEffect, useState } from 'react'
import { InputDialog } from './InputDialog'
import { apiChangePwd, apiCreateNotebook, apiLogin } from '@/api/endpoints'
import { toast } from '@/stores/toast'
import * as Dialog from '@radix-ui/react-dialog'
import { ConfirmDialog } from './ConfirmDialog'
import { useDebounceClick } from '@/hooks/useDebounceClick'

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, search, setSearch } = useUIStore()
  const createNewNote = useNoteStore((s) => s.createNewNote)
  const dirty = useNoteStore((s) => s.dirty)
  const nav = useNavigate()
  const { data: profile } = useProfile()
  const qc = useQueryClient()
  const [dlgCreateOpen, setDlgCreateOpen] = useState(false)
  const [pwdOpen, setPwdOpen] = useState(false)
  const [oldPwd, setOldPwd] = useState('')
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [show0, setShow0] = useState(false)
  const [show1, setShow1] = useState(false)
  const [show2, setShow2] = useState(false)
  const [pwdMsg, setPwdMsg] = useState('')
  const [pwdLoading, setPwdLoading] = useState(false)
  // 退出登录确认
  const [confirmLogout, setConfirmLogout] = useState(false)
  // 新建笔记确认（当存在未保存更改）
  const [confirmNewNote, setConfirmNewNote] = useState(false)
  // 修改密码前的保存确认
  const [confirmChangePwd, setConfirmChangePwd] = useState(false)
  const debounceClick = useDebounceClick()
  
  // 移动端检测
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768) // 768px 作为移动端断点
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  const doCreateNewNote = debounceClick(async () => {
    await createNewNote()
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['notes'] }),
      qc.invalidateQueries({ queryKey: ['notebooks'] })
    ])
    nav('/')
    toast('已创建新笔记')
  })
  // Esc 关闭
  useEffect(() => {
    if (!sidebarOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !pwdOpen) setSidebarOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sidebarOpen, setSidebarOpen, pwdOpen])
  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={`fixed left-0 right-0 top-12 bottom-0 bg-black/40 backdrop-blur-sm z-40 ${pwdOpen ? 'pointer-events-none' : ''}`}
            onClick={() => { if (!pwdOpen) setSidebarOpen(false) }}
          />
          <motion.aside
            key="drawer"
            initial={{ x: -320, opacity: 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="fixed left-0 top-12 bottom-0 w-[min(88vw,var(--sidebar-w))] bg-white dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col shadow-2xl shadow-black/20 dark:shadow-black/60 z-50"
          >
      <div className="p-3 flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 group">
        <Search size={18} className="text-neutral-400 group-focus-within:text-blue-500 transition-colors duration-150" />
        <input placeholder="搜索笔记标题..." className="w-full bg-transparent outline-none text-sm transition-all duration-150 focus:placeholder-gray-400" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="p-3 pointer-events-auto">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button id="create-bar" className="w-full px-3 py-2 text-sm rounded bg-brand text-white flex items-center justify-between transition-all duration-150 ease-out transform hover:brightness-105 hover:scale-[1.01] active:scale-[0.99] active:brightness-95 shadow-sm hover:shadow">
              <span className="flex items-center gap-2"><Plus size={16} /> 新建</span>
            </button>
          </DropdownMenu.Trigger>
            <DropdownMenu.Content className="w-full min-w-[220px] bg-white dark:bg-neutral-900 rounded border shadow-lg p-1 animate-in slide-in-from-top-2 duration-200 z-[60]">
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 transition-colors duration-150" onSelect={async () => {
              if (dirty) { setConfirmNewNote(true); return }
              await doCreateNewNote()
            }}>
              <SquarePen size={16} /> 新建笔记
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 transition-colors duration-150" onSelect={() => setDlgCreateOpen(true)}>
              <Notebook size={16} /> 新建笔记本
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
  <div className="p-3 text-xs uppercase text-neutral-500 flex items-center gap-2">
        <FolderTree size={16} /> 笔记与笔记本
      </div>
      <div className="px-1 pb-3 text-sm text-neutral-600 dark:text-neutral-300">
        <SidebarTree isMobile={isMobile} />
      </div>
      <div className="mt-auto p-3 text-sm opacity-70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CircleUserRound size={16} className="flex-shrink-0" />
          <span className="truncate">{profile?.user_name ?? '未登录'}</span>
        </div>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="p-2 rounded transition-all duration-150 ease-out transform hover:bg-neutral-100 hover:scale-[1.02] active:scale-[0.98] active:bg-neutral-200 dark:hover:bg-neutral-900" title="设置">
              <Settings size={16} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content className="min-w-[220px] bg-white dark:bg-neutral-900 rounded border shadow-md p-1 z-[60]">
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => {
              if (dirty) {
                setConfirmChangePwd(true)
                return
              }
              setPwdOpen(true)
            }}>
              <KeyRound size={16} /> 修改密码
            </DropdownMenu.Item>
            <DropdownMenu.Item className="px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2" onSelect={() => setConfirmLogout(true)}>
              <LogOut size={16} /> 退出登录
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>

      {/* 创建笔记本对话框 */}
      <InputDialog
        open={dlgCreateOpen}
        onOpenChange={setDlgCreateOpen}
        title="新建笔记本"
  placeholder="输入笔记本名称..."
  maxLength={20}
        onConfirm={debounceClick(async (v) => {
          const name = v.trim()
          if (!name) { toast('名称不能为空', 'error'); return }
          if (name.length > 20) { toast('名称不应超过 20 个字符', 'error'); return }
          try {
            await apiCreateNotebook({ notebook_name: name })
            await Promise.all([
              qc.invalidateQueries({ queryKey: ['notebooks'] }),
              qc.invalidateQueries({ queryKey: ['notes'] })
            ])
            setDlgCreateOpen(false)
            toast('已创建笔记本')
          } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : '创建失败'
            toast(msg, 'error')
          }
        })}
      />
      {/* 修改密码弹窗（Dialog，避免影响侧边栏） */}
      <Dialog.Root open={pwdOpen} onOpenChange={setPwdOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-[120]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-sm bg-white dark:bg-neutral-950 border rounded-xl shadow-lg p-4 z-[130]">
            <div className="flex items-center mb-3">
              <Dialog.Title className="font-medium">修改密码</Dialog.Title>
              <Dialog.Close asChild>
                <button className="ml-auto p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800"><X size={16} /></button>
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">输入当前密码验证身份，设置新密码并确认，需为6到18位且包含大小写字母、数字与特殊字符。</Dialog.Description>
            <div className="space-y-2">
              <div className="relative">
                <input type={show0 ? 'text' : 'password'} maxLength={18} className="w-full border rounded px-3 py-2 bg-transparent pr-9" placeholder="当前密码" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onClick={() => setShow0(v => !v)}>{show0 ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
              <div className="relative">
                <input type={show1 ? 'text' : 'password'} maxLength={18} className="w-full border rounded px-3 py-2 bg-transparent pr-9" placeholder="新密码" value={p1} onChange={(e) => setP1(e.target.value)} />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onClick={() => setShow1(v => !v)}>{show1 ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
              <div className="relative">
                <input type={show2 ? 'text' : 'password'} maxLength={18} className="w-full border rounded px-3 py-2 bg-transparent pr-9" placeholder="确认新密码" value={p2} onChange={(e) => setP2(e.target.value)} />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800" onClick={() => setShow2(v => !v)}>{show2 ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
              {pwdMsg && <div className="text-sm opacity-80">{pwdMsg}</div>}
              <div className="flex justify-end gap-2 pt-1">
                <Dialog.Close asChild>
                  <button className="px-3 py-1.5 text-sm rounded border hover:bg-neutral-100 dark:hover:bg-neutral-900">取消</button>
                </Dialog.Close>
                <button
                  disabled={pwdLoading}
                  className="px-3 py-1.5 text-sm rounded bg-brand text-white hover:brightness-105 active:brightness-95 disabled:opacity-60"
                  onClick={debounceClick(async () => {
                    setPwdMsg('')
                    setPwdLoading(true)
                    try {
                      // 验证输入
                      if (!oldPwd) { setPwdMsg('请输入当前密码'); return }
                      if (!p1 || !p2) { setPwdMsg('请输入两次新密码'); return }
                      const passOk = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{6,18}$/.test(p1)
                      if (!passOk) { setPwdMsg('新密码必须为6~18位且包含大小写字母、数字和特殊字符'); return }
                      if (p1 !== p2) { setPwdMsg('两次新密码不一致'); return }
                      
                      // 1. 先用旧密码验证身份
                      if (!profile?.user_name) { setPwdMsg('无法获取用户信息'); return }
                      await apiLogin({ user_name: profile.user_name, password: oldPwd })
                      
                      // 2. 验证通过后修改密码
                      await apiChangePwd({ password1: p1, password2: p2 })
                      
                      setPwdMsg('密码修改成功，即将退出登录')
                      setOldPwd(''); setP1(''); setP2('')
                      toast('密码修改成功，请用新密码重新登录')
                      
                      // 3. 修改成功后立即退出登录
                      setTimeout(() => {
                        setPwdOpen(false)
                        localStorage.removeItem('im_token')
                        nav('/auth/login')
                      }, 1500)
                      
                    } catch (e: unknown) {
                      const text = e instanceof Error ? e.message : '修改失败'
                      setPwdMsg(text)
                      toast(text, 'error')
                    } finally {
                      setPwdLoading(false)
                    }
                  })}
                >{pwdLoading ? '处理中…' : '提交'}</button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 退出登录确认 */}
      <ConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="确认退出登录"
        description="退出后需要重新登录才能继续使用。"
        onConfirm={() => {
          setConfirmLogout(false)
          localStorage.removeItem('im_token')
          nav('/auth/login')
        }}
      />
      {/* 新建笔记确认（存在未保存更改时） */}
      <ConfirmDialog
        open={confirmNewNote}
        onOpenChange={setConfirmNewNote}
        title="创建新笔记？"
        description="当前有未保存的更改，继续将丢失未保存内容。"
        onConfirm={async () => {
          setConfirmNewNote(false)
          await doCreateNewNote()
        }}
      />
      {/* 修改密码前确认（存在未保存更改时） */}
      <ConfirmDialog
        open={confirmChangePwd}
        onOpenChange={setConfirmChangePwd}
        title="修改密码"
        description="当前有未保存的更改，修改密码后将丢失。确认继续吗？"
        onConfirm={() => {
          setConfirmChangePwd(false)
          setPwdOpen(true)
        }}
      />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

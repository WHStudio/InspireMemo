import { useState } from 'react'
import { Eye, EyeOff, CircleUserRound, KeyRound } from 'lucide-react'
import { apiRegister } from '@/api/endpoints'
import { Link, useNavigate } from 'react-router-dom'
import { useDebounceClick } from '@/hooks/useDebounceClick'

export function RegisterPage() {
  const [user_name, setUserName] = useState('')
  const [password1, setPassword1] = useState('')
  const [password2, setPassword2] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const nav = useNavigate()
  const [show1, setShow1] = useState(false)
  const [show2, setShow2] = useState(false)
  const debounceClick = useDebounceClick()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
  const name = user_name.trim()
  if (name.length < 4 || name.length > 20) { setError('用户名需为 4~20 位'); return }
  const passOk = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{6,18}$/.test(password1)
  if (!passOk) { setError('密码必须为6~18位，且必须包含大小写字母、数字和特殊字符'); return }
  if (password1 !== password2) { setError('两次密码不一致'); return }
  await apiRegister({ user_name: name, password1, password2 })
      nav('/auth/login')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '注册失败'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen flex items-center justify-center p-4">
      <div className="w-[340px]">
        {/* 品牌区域 */}
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center gap-3 mb-2">
            <img 
              src="/favicon.svg" 
              alt="InspireMemo" 
              className="w-8 h-8"
            />
            <span className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">
              InspireMemo
            </span>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 text-center">
            灵笺，AI赋能的云笔记
          </p>
        </div>
        
        <form onSubmit={debounceClick(onSubmit)} className="p-6 rounded-lg border shadow-lg bg-white dark:bg-neutral-900 transition-all duration-200 hover:shadow-xl transform hover:scale-[1.005]">
          <h1 className="text-xl font-semibold mb-4">注册</h1>
        <div className="mb-3">
          <label className="text-sm flex items-center gap-2">
            <CircleUserRound size={16} />
            用户名
          </label>
          <input 
            className="w-full border rounded px-3 py-2 transition-all duration-150 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none hover:border-neutral-400" 
            value={user_name} 
            maxLength={20} 
            onChange={(e) => setUserName(e.target.value.slice(0, 20))} 
          />
        </div>
        <div className="mb-3">
          <label className="text-sm flex items-center gap-2">
            <KeyRound size={16} />
            密码
          </label>
          <div className="relative">
            <input 
              type={show1 ? 'text' : 'password'} 
              className="w-full border rounded px-3 py-2 pr-9 transition-all duration-150 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none hover:border-neutral-400" 
              maxLength={18} 
              value={password1} 
              onChange={(e) => setPassword1(e.target.value.slice(0, 18))} 
            />
            <button 
              type="button" 
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 active:scale-95" 
              onClick={() => setShow1(v => !v)}
            >
              {show1 ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <div className="mb-4">
          <label className="text-sm flex items-center gap-2">
            <KeyRound size={16} />
            确认密码
          </label>
          <div className="relative">
            <input 
              type={show2 ? 'text' : 'password'} 
              className="w-full border rounded px-3 py-2 pr-9 transition-all duration-150 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none hover:border-neutral-400" 
              maxLength={18} 
              value={password2} 
              onChange={(e) => setPassword2(e.target.value.slice(0, 18))} 
            />
            <button 
              type="button" 
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 active:scale-95" 
              onClick={() => setShow2(v => !v)}
            >
              {show2 ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
        <button 
          disabled={loading} 
          className="w-full bg-brand text-white rounded py-2 transition-all duration-150 ease-out transform hover:brightness-105 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-sm hover:shadow"
        >
          {loading ? '注册中...' : '注册'}
        </button>
        <div className="text-sm mt-3 text-center">
          已有账号？<Link to="/auth/login" className="text-brand hover:underline transition-all duration-150">去登录</Link>
        </div>
        </form>
      </div>
    </div>
  )
}

export default RegisterPage

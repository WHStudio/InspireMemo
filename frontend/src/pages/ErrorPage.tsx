import { isRouteErrorResponse, useRouteError, Link } from 'react-router-dom'

export function ErrorPage() {
  const error = useRouteError()
  const title = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : '应用出现错误'
  const message = isRouteErrorResponse(error)
    ? (error.data as any)?.message || '发生未知错误'
    : (error as any)?.message || '发生未知错误'

  return (
    <div className="h-screen flex items-center justify-center p-6">
      <div className="max-w-lg w-full border rounded-lg p-6 bg-white dark:bg-neutral-950">
        <h1 className="text-xl font-semibold mb-2">{title}</h1>
        <p className="text-sm opacity-80 mb-4">{message}</p>
        <div className="flex gap-2">
          <Link to="/" className="px-3 py-1.5 text-sm rounded bg-brand text-white">返回首页</Link>
          <button className="px-3 py-1.5 text-sm rounded border" onClick={() => location.reload()}>刷新页面</button>
        </div>
      </div>
    </div>
  )
}

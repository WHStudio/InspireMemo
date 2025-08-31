import { useCallback, useRef } from 'react'

/**
 * 防重复点击Hook
 * @param delay 禁用时间，默认500ms
 * @returns 包装后的回调函数
 */
export function useDebounceClick(delay: number = 500) {
  const lastClickTime = useRef<number>(0)

  const debounceHandler = useCallback(
    <T extends (...args: any[]) => void | Promise<void>>(callback: T) => {
      return (...args: Parameters<T>) => {
        const now = Date.now()
        if (now - lastClickTime.current < delay) {
          return // 防止重复点击
        }
        lastClickTime.current = now
        return callback(...args)
      }
    },
    [delay]
  )

  return debounceHandler
}

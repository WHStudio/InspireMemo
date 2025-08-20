import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface InputDialogProps {
  open: boolean
  title: string
  placeholder?: string
  defaultValue?: string
  confirmText?: string
  cancelText?: string
  maxLength?: number
  onOpenChange: (open: boolean) => void
  onConfirm: (value: string) => void
}

export function InputDialog({ open, onOpenChange, title, placeholder, defaultValue, confirmText = '确定', cancelText = '取消', maxLength, onConfirm }: InputDialogProps) {
  const [value, setValue] = useState(defaultValue ?? '')
  useEffect(() => {
    if (open) setValue(defaultValue ?? '')
  }, [open, defaultValue])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Dialog.Overlay className="fixed inset-0 bg-black/40 z-[100]" />
            </motion.div>
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="w-full max-w-[460px] rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.4)] p-5"
                >
                <div className="flex items-center mb-3">
                  <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
                  <Dialog.Close asChild>
                    <button className="ml-auto p-1 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 dark:hover:bg-neutral-800" aria-label="关闭">
                      <X size={16} />
                    </button>
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">{placeholder || '请输入内容并按回车确认'}</Dialog.Description>
                <input
                  autoFocus
                  className="w-full border rounded-md px-3 py-2 bg-transparent mb-3 outline-none transition-all duration-150 focus:ring-2 focus:ring-brand/30 focus:border-brand border-neutral-300 dark:border-neutral-700"
                  placeholder={placeholder}
                  value={value}
                  maxLength={maxLength ?? 100}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      const v = value.trim()
                      if (!v) return
                      onConfirm(v)
                    }
                  }}
                />
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">按 Enter 确认，Esc 取消。</div>
                <div className="flex justify-end gap-2">
                  <Dialog.Close asChild>
                    <button className="px-3 py-1.5 text-sm rounded border transition-all duration-150 hover:bg-neutral-100 hover:scale-[1.02] active:bg-neutral-200 active:scale-[0.98]">{cancelText}</button>
                  </Dialog.Close>
                  <button
                    className="px-3 py-1.5 text-sm rounded bg-brand text-white transition-all duration-150 hover:brightness-105 hover:scale-[1.02] active:brightness-95 active:scale-[0.98]"
                    onClick={() => { const v = value.trim(); if (!v) return; onConfirm(v) }}
                  >
                    {confirmText}
                  </button>
                </div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

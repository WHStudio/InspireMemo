import * as Dialog from '@radix-ui/react-dialog'
import { X, AlertTriangle } from 'lucide-react'
import { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ConfirmDialogProps {
  open: boolean
  title?: string
  description?: ReactNode
  confirmText?: string
  cancelText?: string
  destructive?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function ConfirmDialog({
  open,
  title = '请确认',
  description,
  confirmText = '确定',
  cancelText = '取消',
  destructive = false,
  onOpenChange,
  onConfirm
}: ConfirmDialogProps) {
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
                  className="w-full max-w-[480px] rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.4)] p-5"
                >
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={18} className={destructive ? 'text-red-600' : 'text-amber-500'} />
                  <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
                  <Dialog.Close asChild>
                    <button className="ml-auto p-1 rounded transition-all duration-150 hover:bg-neutral-100 hover:scale-105 dark:hover:bg-neutral-800" aria-label="关闭">
                      <X size={16} />
                    </button>
                  </Dialog.Close>
                </div>
                {description && (
                  <Dialog.Description className="text-sm text-neutral-700 dark:text-neutral-300 mb-4">{description}</Dialog.Description>
                )}
                <div className="flex justify-end gap-2">
                  <Dialog.Close asChild>
                    <button className="px-3 py-1.5 text-sm rounded border transition-all duration-150 hover:bg-neutral-100 hover:scale-[1.02] active:bg-neutral-200 active:scale-[0.98] dark:hover:bg-neutral-800">{cancelText}</button>
                  </Dialog.Close>
                  <button
                    className={`px-3 py-1.5 text-sm rounded text-white transition-all duration-150 hover:brightness-105 hover:scale-[1.02] active:brightness-95 active:scale-[0.98] ${destructive ? 'bg-red-600' : 'bg-brand'}`}
                    onClick={onConfirm}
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

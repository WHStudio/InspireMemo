import { useToastStore } from '@/stores/toast'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCheck, CircleX } from 'lucide-react'

export function Toasts() {
  const items = useToastStore((s) => s.items)
  const remove = useToastStore((s) => s.remove)
  return (
    <div className="pointer-events-none fixed right-3 top-14 z-[200] flex flex-col gap-2">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div 
            key={t.id} 
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`pointer-events-auto min-w-[160px] max-w-[60vw] text-white text-sm px-3 py-2 rounded shadow-lg cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-150 flex items-center gap-2 ${
              t.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
            onClick={() => remove(t.id)}
          >
            {t.type === 'success' ? (
              <CheckCheck size={16} className="flex-shrink-0" />
            ) : (
              <CircleX size={16} className="flex-shrink-0" />
            )}
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

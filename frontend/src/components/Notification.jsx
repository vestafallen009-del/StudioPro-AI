import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, X } from 'lucide-react'

export default function Notification({ note, close }) {
  return (
    <div aria-live="polite">
      <AnimatePresence>
        {note && (
          <motion.div key={note.key} className={`toast ${note.type}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {note.type === 'error' ? <CircleAlert size={18} /> : <CircleCheck size={18} />}
            <span>{note.text}</span>
            <button className="icon" aria-label="بستن" onClick={close}><X size={14} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

export default function ToolSection({ title, icon: Icon, initial = false, children }) {
  const [open, setOpen] = useState(initial)
  return (
    <section className={open ? 'section open' : 'section'}>
      <button className="section-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon size={17} /><span>{title}</span><ChevronDown size={15} className="chev" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="clip" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
            <div className="section-body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

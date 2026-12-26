import { useState } from 'react'
import { Settings, UserRound } from 'lucide-react'

export default function TopBar({ job, reset }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('پروژه‌ی بدون نام')
  return (
    <header className="topbar">
      <div className="brand"><img src="/logo.svg" alt="" /><b dir="ltr">StudioPro AI</b></div>
      <input className="project" aria-label="نام پروژه" value={name} onChange={(e) => setName(e.target.value)} />
      <span className="status"><i className={job.busy ? 'busy' : ''} />{job.label}</span>
      <button className="icon" aria-label="تنظیمات" aria-expanded={open} onClick={() => setOpen(!open)}><Settings size={18} /></button>
      <span className="user"><UserRound size={16} />کاربر مهمان</span>
      {open && (
        <div className="popover">
          <button onClick={() => { reset(); setOpen(false) }}>بازنشانی تنظیمات این تصویر</button>
        </div>
      )}
    </header>
  )
}

import { useCallback, useEffect, useState } from 'react'
import TopBar from './components/TopBar.jsx'
import Workspace from './components/Workspace.jsx'
import ToolsPanel from './components/ToolsPanel.jsx'
import Notification from './components/Notification.jsx'
import { useImages } from './hooks/useImages.js'
import { DEFAULTS } from './utils/image.js'
import * as api from './services/imageApi.js'

export default function App() {
  const [note, setNote] = useState(null)
  const notify = useCallback((type, text) => setNote({ type, text, key: Date.now() }), [])
  useEffect(() => { if (note) { const t = setTimeout(() => setNote(null), 6000); return () => clearTimeout(t) } }, [note])
  const library = useImages(notify)
  const set = (key, value) => library.change({ [key]: value })
  const [logo, setLogo] = useState(null)
  const [font, setFont] = useState(null)
  const [fonts, setFonts] = useState([])
  const [zip, setZip] = useState(null)
  const [job, setJob] = useState({ busy: false, progress: 0, label: 'آماده' })

  useEffect(() => {
    let timer, tries = 0
    const load = () => api.getFonts().then((names) => {
      names.forEach((n) => document.fonts.add(new FontFace(n, `url("/api/fonts/${encodeURIComponent(n)}")`)))
      // Load the interface font again in case the server was not ready when the page opened.
      if (names.includes('BNazanin.ttf')) new FontFace('StudioNazanin', 'url("/api/fonts/BNazanin.ttf")').load().then((face) => document.fonts.add(face)).catch(() => notify('error', 'پرونده‌ی BNazanin.ttf معتبر نیست.'))
      setFonts(names)
    }).catch((e) => { if (++tries < 30) timer = setTimeout(load, 2000); else notify('error', e.message) })
    load()
    return () => clearTimeout(timer)
  }, [notify])

  const save = (url, name) => api.download(url, name).catch((e) => notify('error', e.message))

  const pickLogo = (file) => {
    if (!/\.(jpe?g|png|webp)$/i.test(file.name)) return notify('error', 'نشان باید JPG، PNG یا WEBP باشد.')
    if (logo) URL.revokeObjectURL(logo.url)
    setLogo({ file, name: file.name, url: URL.createObjectURL(file) })
    library.clearResults()
  }
  const pickFont = async (file) => {
    if (!/\.(ttf|otf)$/i.test(file.name)) return notify('error', 'قلم باید TTF یا OTF باشد.')
    try {
      const family = `user-${Date.now()}`
      const face = new FontFace(family, await file.arrayBuffer())
      await face.load()
      document.fonts.add(face)
      setFont({ file, name: file.name, family })
      library.clearResults()
      set('font', 'upload')
      notify('success', 'قلم بارگذاری شد.')
    } catch { notify('error', 'پرونده‌ی قلم خراب یا نامعتبر است.') }
  }

  const run = async (targets) => {
    if (!targets.length) return
    setZip(null)
    setJob({ busy: true, progress: 0, label: 'در حال بارگذاری' })
    try {
      const { job_id } = await api.startJob(targets, logo, font)
      let state, lost = 0
      do {
        await new Promise((r) => setTimeout(r, 500))
        try {
          state = await api.getJob(job_id)
          lost = 0
        } catch (error) {
          if (error.status === 404 || ++lost >= 10) throw error
          setJob((j) => ({ ...j, label: 'تلاش دوباره برای اتصال' }))
          await new Promise((r) => setTimeout(r, 1500))
          continue
        }
        setJob({ busy: true, progress: state.progress, label: `پردازش ${state.files.length.toLocaleString('fa')} از ${state.total.toLocaleString('fa')}` })
      } while (!state || state.status === 'queued' || state.status === 'running')
      // Record each image's outcome, unless its settings changed while processing.
      library.setImages((list) => list.map((image) => {
        const index = targets.findIndex((t) => t.id === image.id)
        const file = state.files.find((f) => f.index === index)
        if (!file || image.settings !== targets[index].settings) return image
        return file.error ? { ...image, result: null, error: file.error } : { ...image, error: null, result: { ...file, url: api.fileUrl(job_id, index) } }
      }))
      if (state.status !== 'done') throw new Error(state.error || 'پردازش ناموفق بود.')
      const failed = state.files.filter((f) => f.error)
      const ok = state.files.length - failed.length
      setZip(api.zipUrl(job_id))
      if (failed.length) notify('error', `${ok.toLocaleString('fa')} موفق، ${failed.length.toLocaleString('fa')} ناموفق: ${failed[0].error}`)
      else notify('success', `${ok.toLocaleString('fa')} تصویر پردازش شد.`)
      setJob({ busy: false, progress: 100, label: failed.length ? 'تکمیل با خطا' : 'تکمیل شد' })
    } catch (error) {
      notify('error', error.message)
      setJob({ busy: false, progress: 0, label: 'ناموفق' })
    }
  }

  const shared = { ...library, logo, font, job, save }
  return (
    <div className="app">
      <TopBar job={job} reset={() => { library.change(DEFAULTS); notify('success', 'تنظیمات تصویر بازنشانی شد.') }} />
      <main className="main">
        <ToolsPanel {...shared} set={set} fonts={fonts} zip={zip} pickLogo={pickLogo} pickFont={pickFont} run={run} />
        <Workspace {...shared} />
      </main>
      <Notification note={note} close={() => setNote(null)} />
    </div>
  )
}

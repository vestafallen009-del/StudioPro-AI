import { useEffect, useState } from 'react'
import { DEFAULTS } from '../utils/image.js'

const read = (file) => new Promise((resolve, reject) => {
  if (!/\.(jpe?g|png|webp)$/i.test(file.name) || file.size > 25 * 1048576) return reject(new Error(file.name))
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => resolve({ id: crypto.randomUUID(), file, url, name: file.name, size: file.size, w: img.naturalWidth, h: img.naturalHeight })
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(file.name)) }
  img.src = url
})

export function useImages(notify) {
  const [images, setImages] = useState([])
  const [selectedId, select] = useState(null)
  const [draft, setDraft] = useState(DEFAULTS)
  const selected = images.find((i) => i.id === selectedId)
  const settings = selected?.settings ?? draft

  useEffect(() => {
    if (!images.length) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [images.length])

  const add = async (files) => {
    const results = await Promise.allSettled([...files].map(read))
    const ok = results.filter((r) => r.status === 'fulfilled').map((r) => ({ ...r.value, settings: { ...draft }, result: null }))
    const bad = results.length - ok.length
    if (ok.length) { setImages((list) => [...list, ...ok]); select(ok[0].id) }
    if (bad) notify('error', `${bad.toLocaleString('fa')} پرونده پذیرفته نشد (فقط JPG، PNG و WEBP تا ۲۵ مگابایت).`)
    else if (ok.length) notify('success', `${ok.length.toLocaleString('fa')} تصویر افزوده شد.`)
  }
  const remove = (id) => {
    const item = images.find((i) => i.id === id)
    if (item) URL.revokeObjectURL(item.url)
    const rest = images.filter((i) => i.id !== id)
    setImages((list) => list.filter((i) => i.id !== id))
    if (id === selectedId) select(rest[0]?.id ?? null)
  }
  // Any change makes the processed result stale, so it is cleared.
  const change = (patch) => {
    if (!selected) return setDraft((s) => ({ ...s, ...patch }))
    setImages((list) => list.map((i) => (i.id === selectedId ? { ...i, result: null, error: null, settings: { ...i.settings, ...patch } } : i)))
  }
  const applyToAll = () => setImages((list) => list.map((i) => ({ ...i, result: null, error: null, settings: { ...settings } })))
  const clearResults = () => setImages((list) => list.map((i) => ({ ...i, result: null, error: null, settings: { ...i.settings } })))
  return { images, setImages, selected, settings, select, add, remove, change, applyToAll, clearResults }
}

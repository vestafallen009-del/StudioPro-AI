import { X } from 'lucide-react'

export default function ThumbnailStrip({ images, selected, select, remove }) {
  if (!images.length) return null
  return (
    <ul className="strip">
      {images.map((i) => (
        <li key={i.id} className={`${i.id === selected?.id ? 'active' : ''} ${i.error ? 'failed' : i.result ? 'ready' : ''}`} title={i.error ?? i.name}>
          <button onClick={() => select(i.id)} aria-label={i.name}><img src={i.url} alt="" /></button>
          <button className="remove" aria-label={`حذف ${i.name}`} onClick={() => remove(i.id)}><X size={12} /></button>
        </li>
      ))}
    </ul>
  )
}

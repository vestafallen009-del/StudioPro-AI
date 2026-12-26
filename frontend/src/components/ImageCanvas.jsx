import { useState } from 'react'
import { Minus, Plus, Maximize } from 'lucide-react'
import BeforeAfterViewer from './BeforeAfterViewer.jsx'
import ImageUploader from './ImageUploader.jsx'
import { outputSize } from '../utils/image.js'

export default function ImageCanvas({ selected: image, settings, logo, font, add, save }) {
  const [zoom, setZoom] = useState(1)
  const [mode, setMode] = useState('split')
  if (!image) return (
    <div className="canvas empty">
      <h1>تصویرهای خود را روی میز کار بگذارید</h1>
      <p>چند تصویر را بکشید و اینجا رها کنید، یا از رایانه انتخاب کنید.</p>
      <ImageUploader label="انتخاب تصاویر" accept=".jpg,.jpeg,.png,.webp" multiple onFiles={add} />
    </div>
  )
  const ratio = image.result ? image.result.width / image.result.height : outputSize(image, settings).ratio
  return (
    <div className="canvas">
      <div className="toolbar">
        <div className="segments">{[['before', 'قبل'], ['split', 'مقایسه'], ['after', 'بعد']].map(([v, t]) => <button key={v} aria-pressed={mode === v} onClick={() => setMode(v)}>{t}</button>)}</div>
        <span className="info"><b dir="auto">{image.name}</b><span dir="ltr">{image.w} × {image.h}</span><span>{(image.size / 1048576).toLocaleString('fa', { maximumFractionDigits: 2 })} مگابایت</span></span>
        <div className="zoom">
          {image.result && <button className="download" onClick={() => save(image.result.url, image.result.name)}>دانلود تصویر</button>}
          <button className="icon" aria-label="کوچک‌نمایی" onClick={() => setZoom(Math.max(0.25, zoom - 0.25))}><Minus size={16} /></button>
          <output>{Math.round(zoom * 100).toLocaleString('fa')}٪</output>
          <button className="icon" aria-label="بزرگ‌نمایی" onClick={() => setZoom(Math.min(4, zoom + 0.25))}><Plus size={16} /></button>
          <button className="icon" aria-label="اندازه‌ی صفحه" onClick={() => setZoom(1)}><Maximize size={16} /></button>
        </div>
      </div>
      <div className="stage">
        <div className="scroll" dir="ltr">
          <div className="frame" style={{ aspectRatio: ratio, width: `calc(min(100cqw - 64px, (100cqh - 64px) * ${ratio}) * ${zoom})` }}>
            <div className="picture"><BeforeAfterViewer image={image} settings={settings} logo={logo} font={font} mode={mode} /></div>
          </div>
        </div>
      </div>
      <p className="hint" role={image.error ? 'alert' : undefined}>{image.error && <b>خطا: {image.error} </b>}{image.result ? 'خروجی واقعی پردازش‌شده با Pillow نمایش داده می‌شود.' : 'پیش‌نمایش تقریبی است (وضوح لبه‌ها فقط پس از پردازش دیده می‌شود).'}</p>
    </div>
  )
}

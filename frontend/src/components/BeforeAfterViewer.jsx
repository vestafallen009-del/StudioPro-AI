import { useState } from 'react'

export default function BeforeAfterViewer({ image, settings: s, logo, font, mode }) {
  const [split, setSplit] = useState(50)
  const look = { warm: 'sepia(.25)', cool: 'hue-rotate(12deg) saturate(.9)', vintage: 'sepia(.45)', mono: 'grayscale(1)', vivid: 'saturate(1.35) contrast(1.1)' }[s.preset] ?? ''
  const focus = { objectPosition: `${s.cropX}% ${s.cropY}%` }
  const filter = `${look} brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturation}%) blur(${s.blur / 4}px)`
  const clip = mode === 'before' ? 'inset(0 0 0 100%)' : mode === 'split' ? `inset(0 0 0 ${split}%)` : 'none'
  return (
    <>
      <img className="layer" src={image.url} alt={image.name} style={mode === 'before' ? { objectFit: 'contain' } : focus} />
      <div className="layer" style={{ clipPath: clip }}>
        {image.result ? <img className="layer" src={image.result.url} alt="خروجی پردازش‌شده" /> : <>
        <img className="layer" src={image.url} alt="" style={{ filter, ...focus }} />
        {logo && s.logoOn && <img className={`mark ${s.logoPos}`} src={logo.url} alt="" style={{ width: `${s.logoSize}%`, opacity: s.logoOpacity / 100 }} />}
        {s.text && <span className={`mark ${s.textPos}`} dir="auto" style={{ fontSize: `${s.textSize}cqw`, opacity: s.textOpacity / 100, color: s.textColor, fontFamily: s.font === 'upload' ? font?.family : s.font ? `"${s.font}"` : undefined }}>{s.text}</span>}
        </>}
      </div>
      {mode === 'split' && (
        <>
          <div className="divider" style={{ left: `${split}%` }} />
          <input className="split" type="range" dir="ltr" aria-label="مقایسه‌ی قبل و بعد" value={split} onChange={(e) => setSplit(+e.target.value)} />
          <span className="tag before">قبل</span><span className="tag after">بعد</span>
        </>
      )}
    </>
  )
}

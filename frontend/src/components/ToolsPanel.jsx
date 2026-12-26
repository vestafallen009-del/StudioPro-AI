import { Images, Stamp, Crop, BadgeCheck, SlidersHorizontal, Type, FileOutput, Play } from 'lucide-react'
import ToolSection from './ToolSection.jsx'
import ImageUploader from './ImageUploader.jsx'
import { RATIOS } from '../utils/image.js'
import { zipUrl } from '../services/imageApi.js'

const POSITIONS = { 'top-right': 'بالا، راست', 'top-left': 'بالا، چپ', center: 'مرکز', 'bottom-right': 'پایین، راست', 'bottom-left': 'پایین، چپ' }

export default function ToolsPanel({ settings: s, set, add, images, selected, applyToAll, logo, font, fonts, zip, save, pickLogo, pickFont, run, job }) {
  const slider = (key, label, min, max) => (
    <label className="field" key={key}>
      <span>{label}<output>{s[key].toLocaleString('fa')}</output></span>
      <input type="range" min={min} max={max} value={s[key]} onChange={(e) => set(key, +e.target.value)} />
    </label>
  )
  const check = (key, label) => <label className="check"><input type="checkbox" checked={s[key]} onChange={(e) => set(key, e.target.checked)} />{label}</label>
  const position = (key) => (
    <label className="field"><span>جایگاه</span>
      <select value={s[key]} onChange={(e) => set(key, e.target.value)}>{Object.entries(POSITIONS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  )
  const segments = (key, values, names = {}) => (
    <div className="segments">{values.map((v) => <button key={v} aria-pressed={s[key] === v} onClick={() => set(key, v)}>{names[v] ?? v}</button>)}</div>
  )
  return (
    <aside className="tools" aria-label="ابزارها">
      <div className="tools-scroll">
        <ToolSection title="تصاویر" icon={Images} initial>
          <ImageUploader label="افزودن تصاویر" accept=".jpg,.jpeg,.png,.webp" multiple onFiles={add} />
        </ToolSection>
        <ToolSection title="نشان تجاری و قلم" icon={Stamp}>
          <ImageUploader label={logo?.name ?? 'بارگذاری نشان تجاری'} accept=".jpg,.jpeg,.png,.webp" onFiles={(f) => pickLogo(f[0])} />
          <ImageUploader label={font?.name ?? 'بارگذاری قلم دلخواه'} accept=".ttf,.otf" onFiles={(f) => pickFont(f[0])} />
        </ToolSection>
        <ToolSection title="اندازه و برش" icon={Crop}>
          {segments('ratio', Object.keys(RATIOS), { original: 'اصلی' })}
          <label className="field"><span>عرض خروجی (پیکسل)</span>
            <input type="number" min="1" max="12000" placeholder="اندازه‌ی اصلی" value={s.width} onChange={(e) => set('width', e.target.value)} />
          </label>
          <label className="field"><span>ارتفاع خروجی (پیکسل)</span>
            <input type="number" min="1" max="12000" placeholder="خودکار" value={s.height} onChange={(e) => set('height', e.target.value)} />
          </label>
          {slider('cropX', 'محل برش افقی', 0, 100)}{slider('cropY', 'محل برش عمودی', 0, 100)}
        </ToolSection>
        <ToolSection title="تنظیمات نشان‌واره" icon={BadgeCheck}>
          {check('logoOn', 'نمایش نشان روی تصویر')}
          {position('logoPos')}{slider('logoSize', 'اندازه (درصد عرض)', 5, 50)}{slider('logoOpacity', 'میزان وضوح', 10, 100)}
        </ToolSection>
        <ToolSection title="نور و فیلتر" icon={SlidersHorizontal}>
          {segments('preset', ['none', 'warm', 'cool', 'vintage', 'mono', 'vivid'], { none: 'اصلی', warm: 'گرم', cool: 'سرد', vintage: 'قدیمی', mono: 'سیاه‌وسفید', vivid: 'زنده' })}
          {slider('brightness', 'روشنایی', 50, 150)}{slider('contrast', 'تضاد', 50, 150)}{slider('saturation', 'اشباع رنگ', 0, 200)}{slider('sharpness', 'وضوح لبه‌ها', 0, 200)}{slider('blur', 'محوشدگی', 0, 10)}
        </ToolSection>
        <ToolSection title="واترمارک متنی" icon={Type}>
          <label className="field"><span>متن</span><input value={s.text} placeholder="برای نمونه: نام برند" onChange={(e) => set('text', e.target.value)} /></label>
          <label className="field"><span>قلم واترمارک</span>
            <select value={s.font} onChange={(e) => set('font', e.target.value)}>
              <option value="">پیش‌فرض</option>{fonts.map((n) => <option key={n} value={n}>{n}</option>)}{font && <option value="upload">{font.name}</option>}
            </select>
          </label>
          {position('textPos')}{slider('textSize', 'اندازه‌ی قلم', 2, 12)}{slider('textOpacity', 'میزان وضوح', 10, 100)}
          <label className="check"><input type="color" value={s.textColor} onChange={(e) => set('textColor', e.target.value)} />رنگ متن</label>
        </ToolSection>
        <ToolSection title="قالب و پردازش" icon={FileOutput}>
          {segments('format', ['JPEG', 'PNG', 'WEBP'])}
          {s.format !== 'PNG' && slider('quality', 'کیفیت', 40, 100)}
          {check('keepName', 'حفظ نام اصلی پرونده‌ها')}
        </ToolSection>
      </div>
      <div className="actions">
        <button disabled={!selected || images.length < 2} onClick={applyToAll}>اعمال این تنظیمات به همه</button>
        <button disabled={job.busy || !selected} onClick={() => run([selected])}>پردازش این تصویر</button>
        <button className="primary" disabled={job.busy || !images.length} onClick={() => run(images)}><Play size={16} />پردازش همه</button>
        {zip && <button className="download" onClick={() => save(zip, 'studiopro-output.zip')}>دریافت ZIP آخرین پردازش</button>}
      </div>
    </aside>
  )
}

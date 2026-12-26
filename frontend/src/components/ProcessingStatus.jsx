import { outputSize } from '../utils/image.js'

export default function ProcessingStatus({ selected: i, images, settings: s, job }) {
  let size = 'نامشخص'
  if (i) {
    const { w, h } = i.result ? { w: i.result.width, h: i.result.height } : outputSize(i, s)
    size = <bdi dir="ltr">{w} × {h}</bdi>
  }
  return (
    <footer className="statusbar">
      <span>خروجی: {size}</span><span>قالب: {s.format}</span>
      <span>کیفیت: {s.format === 'PNG' ? 'بدون اتلاف' : `${s.quality.toLocaleString('fa')}٪`}</span>
      <span>تعداد تصاویر: {images.length.toLocaleString('fa')}</span>
      <span>{job.label}</span><progress max="100" value={job.progress} aria-label="پیشرفت" />
    </footer>
  )
}

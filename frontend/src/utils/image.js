export const RATIOS = { original: null, '1:1': 1, '4:5': 0.8, '16:9': 16 / 9, '9:16': 9 / 16 }
export const DEFAULTS = {
  ratio: 'original', width: '', height: '', cropX: 50, cropY: 50, preset: 'none',
  logoOn: true, logoPos: 'bottom-left', logoSize: 18, logoOpacity: 90,
  brightness: 100, contrast: 100, saturation: 100, sharpness: 100, blur: 0,
  text: '', font: '', textPos: 'bottom-right', textSize: 4, textOpacity: 80, textColor: '#F0F1F2',
  format: 'JPEG', quality: 90, keepName: true,
}
export function outputSize(image, s) {
  let w = Math.max(0, +s.width || 0)
  const h = Math.max(0, +s.height || 0)
  const ratio = w && h ? w / h : RATIOS[s.ratio] ?? image.w / image.h
  w = w || Math.round(h ? h * ratio : Math.min(image.w, image.h * ratio))
  return { w, h: h || Math.round(w / ratio), ratio }
}

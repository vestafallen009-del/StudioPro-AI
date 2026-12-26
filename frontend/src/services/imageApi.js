const OFFLINE = 'ارتباط با سرور برقرار نشد. اجرای بخش پایتون را بررسی کنید.'

async function call(path, options) {
  let res
  try { res = await fetch(path, options) } catch { throw new Error(OFFLINE) }
  if (!res.ok) {
    const detail = (await res.json().catch(() => null))?.detail
    const error = new Error(typeof detail === 'string' ? detail : `${OFFLINE} (${res.status})`)
    error.status = res.status
    throw error
  }
  return res
}
const request = async (path, options) => (await call(`/api${path}`, options)).json().catch(() => { throw new Error(OFFLINE) })

export async function download(url, name) {
  const blob = await (await call(url)).blob().catch((e) => { throw e.status ? e : new Error(OFFLINE) })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function startJob(images, logo, font) {
  const body = new FormData()
  images.forEach((i) => body.append('files', i.file))
  body.append('settings', JSON.stringify(images.map((i) => i.settings)))
  if (logo) body.append('logo', logo.file)
  if (font) body.append('font', font.file)
  return request('/jobs', { method: 'POST', body })
}
export const getJob = (id) => request(`/jobs/${id}`, { signal: AbortSignal.timeout(10000) })
export const getFonts = () => request('/fonts')
export const fileUrl = (id, index) => `/api/jobs/${id}/files/${index}`
export const zipUrl = (id) => `/api/jobs/${id}/zip`

import { http } from '../api/http.js'

// Reads an image address into a data URL, so the image can be stored inside a file.
export async function imageDataUrl(src) {
  const response = await http.get(src, { responseType: 'blob' }).catch(() => null)
  if (!response) throw new Error(`Could not load ${src}`)
  const blob = response.data

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

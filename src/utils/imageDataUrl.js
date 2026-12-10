// Reads an image address into a data URL, so the image can be stored inside a file.
export async function imageDataUrl(src) {
  const response = await fetch(src)
  if (!response.ok) throw new Error(`Could not load ${src}`)
  const blob = await response.blob()

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

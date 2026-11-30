export function tailleDataUrl(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] ?? ''
  return Math.ceil((base64.length * 3) / 4)
}

export function compresserImage(dataUrl: string, largeurMax = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const ratio = Math.min(1, largeurMax / image.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * ratio)
      canvas.height = Math.round(image.height * ratio)
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Impossible de traiter la photo'))
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.6))
    }
    image.onerror = () => reject(new Error('La photo sélectionnée est illisible'))
    image.src = dataUrl
  })
}

export function creerMiniature(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 240
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Impossible de créer la miniature'))
      const ratio = Math.max(320 / image.width, 240 / image.height)
      const w = image.width * ratio
      const h = image.height * ratio
      ctx.drawImage(image, (320 - w) / 2, (240 - h) / 2, w, h)
      resolve(canvas.toDataURL('image/jpeg', 0.6))
    }
    image.onerror = () => reject(new Error('Impossible de créer la miniature'))
    image.src = dataUrl
  })
}

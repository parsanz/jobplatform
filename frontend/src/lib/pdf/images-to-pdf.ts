/**
 * Turns photos (e.g. a paper resume shot with the phone camera) into a single PDF, entirely in
 * the browser. Each image becomes one A4 page; images are re-encoded as JPEG to keep files small.
 */

const A4 = { width: 595.28, height: 841.89 }
const MAX_EDGE = 1800
const MARGIN = 18

async function toJpeg(file: File): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas is not available")
  context.fillStyle = "#fff"
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error("JPEG encode failed"))), "image/jpeg", 0.82)
  )
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height }
}

export async function imagesToPdf(files: File[], filename: string): Promise<File> {
  const images = await Promise.all(files.map(toJpeg))
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0

  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk
    chunks.push(bytes)
    length += bytes.length
  }
  const object = (id: number, body: () => void) => {
    offsets[id] = length
    push(`${id} 0 obj\n`)
    body()
    push("\nendobj\n")
  }

  // Object ids: 1 catalog, 2 pages, then per image: page, image, content.
  const pageIds = images.map((_, index) => 3 + index * 3)
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")
  object(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"))
  object(2, () => push(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${images.length} >>`))

  images.forEach((image, index) => {
    const pageId = pageIds[index]
    const imageId = pageId + 1
    const contentId = pageId + 2
    const fit = Math.min((A4.width - MARGIN * 2) / image.width, (A4.height - MARGIN * 2) / image.height)
    const drawWidth = image.width * fit
    const drawHeight = image.height * fit
    const x = (A4.width - drawWidth) / 2
    const y = (A4.height - drawHeight) / 2
    const content = `q ${drawWidth.toFixed(2)} 0 0 ${drawHeight.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`

    object(pageId, () =>
      push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.width} ${A4.height}] ` +
          `/Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`
      )
    )
    object(imageId, () => {
      push(
        `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`
      )
      push(image.bytes)
      push("\nendstream")
    })
    object(contentId, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`))
  })

  const objectCount = 2 + images.length * 3
  const xrefOffset = length
  push(`xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`)
  for (let id = 1; id <= objectCount; id += 1) {
    push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`)
  }
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`)

  return new File(chunks as BlobPart[], filename, { type: "application/pdf" })
}

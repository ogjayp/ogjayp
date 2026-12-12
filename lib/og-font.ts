import { readFile } from "node:fs/promises"
import { join } from "node:path"

// Open Graph routes render on the Worker, where public/ is a static asset
// and not a readable directory. Node (next dev, prerender) can still read the
// files directly.
export async function readOgFont(filename: string): Promise<ArrayBuffer> {
  try {
    const bytes = await readFile(join(process.cwd(), "public", "fonts", filename))
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  } catch {
    const { env } = await import("cloudflare:workers")
    const asset = await env.ASSETS.fetch(`https://assets.local/fonts/${filename}`)
    if (!asset.ok) {
      throw new Error(`Unable to load font ${filename}`)
    }
    return asset.arrayBuffer()
  }
}

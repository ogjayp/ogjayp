import { NextResponse } from "next/server"
import { scanWeddingFolders } from "@/app/weddings/utils"

// The photo list is produced while the build still has the repo on disk.
// Workers static assets do not expose public/ to node:fs at request time.
export const dynamic = "force-static"

export async function GET() {
  try {
    const weddings = await scanWeddingFolders()
    return NextResponse.json({ weddings })
  } catch (error) {
    console.error("Error scanning wedding folders:", error)
    return NextResponse.json({ weddings: [] }, { status: 500 })
  }
}


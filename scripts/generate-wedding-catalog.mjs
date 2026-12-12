import fs from "node:fs"
import path from "node:path"

const weddingsDir = path.join(process.cwd(), "public", "images", "weddings")
const outFile = path.join(process.cwd(), "app", "weddings", "catalog.json")

function capitalizeWord(word) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

function formatWeddingTitle(folderName) {
  const parts = folderName.split("-")
  let date = ""
  let location = ""

  if (parts.length > 2 && /^(20\d{2})$/.test(parts[parts.length - 1])) {
    date = `${parts[parts.length - 2]} ${parts[parts.length - 1]}`
    parts.splice(parts.length - 2, 2)
  }

  const locationIndex = parts.findIndex((part) => part === "at" || part === "in")
  if (locationIndex !== -1 && locationIndex < parts.length - 1) {
    location = parts
      .slice(locationIndex + 1)
      .map(capitalizeWord)
      .join(" ")
    parts.splice(locationIndex)
  }

  if (parts.length >= 2) {
    return {
      title: `${capitalizeWord(parts[0])} & ${capitalizeWord(parts[1])}`,
      date: date || undefined,
      location: location || undefined,
    }
  }

  return {
    title: parts.map(capitalizeWord).join(" "),
    date: date || undefined,
    location: location || undefined,
  }
}

function scanWeddingFolders() {
  if (!fs.existsSync(weddingsDir)) {
    console.warn("Wedding directory does not exist:", weddingsDir)
    return []
  }

  const weddingFolders = fs
    .readdirSync(weddingsDir, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name)
    .sort((a, b) => a.localeCompare(b))

  const collections = []

  for (const folder of weddingFolders) {
    const files = fs.readdirSync(path.join(weddingsDir, folder))
    const featuredImage = files.find(
      (file) => file === "featured.webp" || file.startsWith("featured."),
    )
    if (!featuredImage) continue

    const imageFiles = files
      .filter((file) => !file.startsWith("featured.") && /\.(jpg|jpeg|png|webp|avif)$/i.test(file))
      .sort((a, b) => a.localeCompare(b))

    const { title, date, location } = formatWeddingTitle(folder)

    collections.push({
      id: folder,
      title,
      location: location || "Wedding Venue",
      date: date || "Wedding Date",
      featuredImage: `/images/weddings/${folder}/${featuredImage}`,
      description: "",
      images: imageFiles.map((file, index) => ({
        src: `/images/weddings/${folder}/${file}`,
        alt: `${title} wedding photo ${index + 1}`,
        caption: `${title}'s wedding`,
      })),
    })
  }

  return collections
}

const weddings = scanWeddingFolders()
fs.writeFileSync(outFile, `${JSON.stringify(weddings, null, 2)}\n`)
console.log(`Wrote ${weddings.length} wedding collections to ${path.relative(process.cwd(), outFile)}`)

import { mkdir, readdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, "..", "..", "..", "..")
const configuredMolecoleSitoPath = process.env.MOLECOLE_SITO_PATH
const molecoleSitoDir = configuredMolecoleSitoPath
  ? path.resolve(projectRoot, configuredMolecoleSitoPath)
  : path.join(projectRoot, "src", "components", "molecole_sito")
const indexPath = path.join(molecoleSitoDir, "index.ts")

// Collects exportable component modules from the molecole_sito directory.
async function collectMolecoleSitoModules() {
  const entries = await readdir(molecoleSitoDir, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => fileName.endsWith(".tsx"))
    .filter((fileName) => fileName.toLowerCase() !== "index.tsx")
    .map((fileName) => fileName.replace(/\.tsx$/i, ""))
    .sort((left, right) => left.localeCompare(right))
}

// Builds index.ts content to re-export every molecole_sito module.
function buildIndexContent(moduleNames) {
  const exportLines = moduleNames.map(
    (moduleName) => `export * from "./${moduleName}"`
  )
  return [
    "// AUTO-GENERATED FILE: do not edit manually.",
    "// Run `node src/app/(builder)/_scripts/generate-molecole-sito-index.mjs` to refresh exports.",
    "",
    ...exportLines,
    "",
  ].join("\n")
}

// Generates and writes the molecole_sito barrel file.
async function generateMolecoleSitoIndex() {
  await mkdir(molecoleSitoDir, { recursive: true })
  const moduleNames = await collectMolecoleSitoModules()
  const indexContent = buildIndexContent(moduleNames)
  await writeFile(indexPath, indexContent, "utf8")
  console.log(
    `Updated ${path.relative(projectRoot, indexPath)} with ${moduleNames.length} export(s).`
  )
}

await generateMolecoleSitoIndex()

import { readdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, "..", "..", "..", "..")
const molecoleDir = path.join(
  projectRoot,
  "src",
  "app",
  "(builder)",
  "_components",
  "molecole"
)
const indexPath = path.join(molecoleDir, "index.ts")

// Collects exportable component modules from the molecole directory.
async function collectMolecoleModules() {
  const entries = await readdir(molecoleDir, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => fileName.endsWith(".tsx"))
    .filter((fileName) => fileName.toLowerCase() !== "index.tsx")
    .map((fileName) => fileName.replace(/\.tsx$/i, ""))
    .sort((left, right) => left.localeCompare(right))
}

// Builds index.ts content to re-export every molecule module.
function buildIndexContent(moduleNames) {
  const exportLines = moduleNames.map(
    (moduleName) => `export * from "./${moduleName}"`
  )
  return [
    "// AUTO-GENERATED FILE: do not edit manually.",
    "// Run `npm run generate:molecole-index` to refresh exports.",
    "",
    ...exportLines,
    "",
  ].join("\n")
}

// Generates and writes the molecole barrel file.
async function generateMolecoleIndex() {
  const moduleNames = await collectMolecoleModules()
  const indexContent = buildIndexContent(moduleNames)
  await writeFile(indexPath, indexContent, "utf8")
  console.log(
    `Updated ${path.relative(projectRoot, indexPath)} with ${moduleNames.length} export(s).`
  )
}

await generateMolecoleIndex()

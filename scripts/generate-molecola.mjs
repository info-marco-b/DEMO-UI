import { access, mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, "..")
const defaultMolecoleDir = path.join(projectRoot, "src", "components", "molecole")

// Parses CLI arguments into a key-value object.
function parseCliArgs(argv) {
  const parsedArgs = {}
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]
    if (!token.startsWith("--")) continue
    const key = token.slice(2)
    const nextToken = argv[index + 1]
    if (!nextToken || nextToken.startsWith("--")) {
      parsedArgs[key] = true
      continue
    }
    parsedArgs[key] = nextToken
    index += 1
  }
  return parsedArgs
}

// Converts a custom wrapped JSON payload into a standard JSON string.
function normalizePayloadJson(payloadText) {
  const trimmedPayload = payloadText.trim()
  if (trimmedPayload.startsWith("{") && trimmedPayload.includes("[") && trimmedPayload.endsWith("}")) {
    const firstBracketIndex = trimmedPayload.indexOf("[")
    const lastBracketIndex = trimmedPayload.lastIndexOf("]")
    if (firstBracketIndex >= 0 && lastBracketIndex > firstBracketIndex) {
      return trimmedPayload.slice(firstBracketIndex, lastBracketIndex + 1)
    }
  }
  return trimmedPayload
}

// Parses payload input and returns the first molecule item.
function parseMoleculePayload(rawPayload) {
  if (!rawPayload || typeof rawPayload !== "string") {
    throw new Error("Missing required payload input.")
  }

  const normalizedPayload = normalizePayloadJson(rawPayload)
  const parsed = JSON.parse(normalizedPayload)
  const firstItem = Array.isArray(parsed) ? parsed[0] : parsed

  if (!firstItem || typeof firstItem !== "object") {
    throw new Error("Payload must contain a valid molecule object.")
  }

  return firstItem
}

// Validates required fields for molecule generation.
function validateMoleculeItem(item) {
  const requiredFields = ["molecola_code", "exampleTitle", "childIndex", "mytsx"]
  for (const field of requiredFields) {
    if (!item[field] || String(item[field]).trim() === "") {
      throw new Error(`Missing required field "${field}" in payload.`)
    }
  }
}

// Validates a technical molecule code for safe filename and identifier generation.
function validateMolecolaCode(rawCode) {
  const molecolaCode = String(rawCode).trim()
  if (!molecolaCode) {
    throw new Error('Invalid "molecola_code": value is empty.')
  }

  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(molecolaCode)) {
    throw new Error(
      'Invalid "molecola_code": use only letters, numbers, "_" or "-", starting with a letter.'
    )
  }

  if (molecolaCode.includes("..") || molecolaCode.includes("/") || molecolaCode.includes("\\")) {
    throw new Error('Invalid "molecola_code": path-like values are not allowed.')
  }

  return molecolaCode
}

// Converts a kebab/snake/spaced name into a PascalCase export name.
function toPascalCase(name) {
  return String(name)
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
}

// Locates the export wrapper body that lists example child components.
function extractWrapperChildrenBody(sourceText) {
  const wrapperMatch = sourceText.match(
    /export\s+function\s+\w+Example\s*\(\)\s*\{[\s\S]*?<ExampleWrapper\b[^>]*>\s*([\s\S]*?)\s*<\/ExampleWrapper>[\s\S]*?\}/
  )
  if (!wrapperMatch) {
    throw new Error("Unable to locate <ExampleWrapper> in source example file.")
  }
  return wrapperMatch[1]
}

// Extracts child function call names from ExampleWrapper body.
function extractChildFunctionNames(wrapperChildrenBody) {
  const childCallMatches = [...wrapperChildrenBody.matchAll(/<([A-Z][A-Za-z0-9_]*)\s*\/>/g)]
  return childCallMatches.map((match) => match[1])
}

// Extracts a full non-exported function declaration by name.
function extractFunctionByName(sourceText, functionName) {
  const functionStart = sourceText.indexOf(`function ${functionName}(`)
  if (functionStart < 0) {
    throw new Error(`Unable to locate function "${functionName}" in source file.`)
  }

  const openingBraceIndex = sourceText.indexOf("{", functionStart)
  if (openingBraceIndex < 0) {
    throw new Error(`Unable to parse function "${functionName}" body.`)
  }

  let depth = 0
  for (let index = openingBraceIndex; index < sourceText.length; index += 1) {
    const char = sourceText[index]
    if (char === "{") depth += 1
    if (char === "}") depth -= 1
    if (depth === 0) {
      return sourceText.slice(functionStart, index + 1)
    }
  }

  throw new Error(`Unbalanced braces while parsing function "${functionName}".`)
}

// Extracts the JSX inside <Example ...>...</Example> and validates title.
function extractExampleInnerJsx(functionBlock, expectedTitle) {
  const exampleMatch = functionBlock.match(/<Example\b([^>]*)>([\s\S]*?)<\/Example>/)
  if (!exampleMatch) {
    throw new Error("Unable to find <Example> wrapper inside selected function.")
  }

  const exampleAttributes = exampleMatch[1] ?? ""
  const titleMatch = exampleAttributes.match(/title="([^"]+)"/)
  const foundTitle = titleMatch?.[1] ?? ""
  if (foundTitle !== expectedTitle) {
    throw new Error(
      `exampleTitle mismatch: expected "${expectedTitle}" but found "${foundTitle || "<empty>"}".`
    )
  }

  return exampleMatch[2].trim()
}

// Finds the function block whose <Example title="..."> matches the expected title.
function findFunctionByExampleTitle(sourceText, functionNames, expectedTitle) {
  for (const functionName of functionNames) {
    const functionBlock = extractFunctionByName(sourceText, functionName)
    try {
      const innerJsx = extractExampleInnerJsx(functionBlock, expectedTitle)
      return { functionName, functionBlock, innerJsx }
    } catch {
      // Ignore non-matching titles and keep searching.
    }
  }
  throw new Error(`Unable to locate an example with title "${expectedTitle}".`)
}

// Returns the requested direct child from the Example content.
function extractChildFromExampleContent(innerJsx, childIndex) {
  if (childIndex === 0) return innerJsx
  throw new Error(
    `childIndex "${childIndex}" is not supported yet for multi-root example content.`
  )
}

// Extracts the import block from the top of the source file.
function extractImportBlock(sourceText) {
  const importBlockMatch = sourceText.match(/^([\s\S]*?)\nexport\s+function\s+\w+Example\s*\(/)
  if (!importBlockMatch) {
    throw new Error("Unable to extract import block from source file.")
  }
  return importBlockMatch[1].trimEnd()
}

// Checks whether a file already exists.
async function fileExists(targetPath) {
  try {
    await access(targetPath)
    return true
  } catch {
    return false
  }
}

// Generates output TSX content for the molecule component.
function buildMoleculeTsxContent({
  importBlock,
  exportName,
  setupStatements,
  innerJsx,
}) {
  const { safeImportBlock, safeSetupStatements, safeInnerJsx } = applyExportNameConflictAlias(
    importBlock,
    setupStatements,
    innerJsx,
    exportName
  )

  const renderedSetupStatements = safeSetupStatements
    ? `${indentMultiline(dedentMultiline(safeSetupStatements), 2)}\n\n`
    : ""

  return `${safeImportBlock}

// Renders the generated ${exportName} molecule extracted from source examples.
export function ${exportName}() {
${renderedSetupStatements}  // Keep defaults from source example by reusing the exact extracted JSX tree.
  return (
    <>
${indentMultiline(safeInnerJsx, 6)}
    </>
  )
}
`
}

// Rewrites JSX/import identifiers when an imported symbol matches the export name.
function applyExportNameConflictAlias(importBlock, setupStatements, innerJsx, exportName) {
  const escapedExportName = exportName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const aliasName = `${exportName}Source`
  const conflictPattern = new RegExp(`\\b${escapedExportName}\\b`)

  if (!conflictPattern.test(importBlock)) {
    return {
      safeImportBlock: importBlock,
      safeSetupStatements: setupStatements,
      safeInnerJsx: innerJsx,
    }
  }

  const importAliasPattern = new RegExp(
    `(\\b${escapedExportName}\\b)(\\s*,|\\s*\\})`,
    "g"
  )
  const openingTagPattern = new RegExp(`<${escapedExportName}\\b`, "g")
  const closingTagPattern = new RegExp(`</${escapedExportName}>`, "g")

  return {
    safeImportBlock: importBlock.replace(
      importAliasPattern,
      `${exportName} as ${aliasName}$2`
    ),
    safeSetupStatements: setupStatements
      .replace(openingTagPattern, `<${aliasName}`)
      .replace(closingTagPattern, `</${aliasName}>`),
    safeInnerJsx: innerJsx
      .replace(openingTagPattern, `<${aliasName}`)
      .replace(closingTagPattern, `</${aliasName}>`),
  }
}

// Removes common leading indentation from multiline code blocks.
function dedentMultiline(text) {
  const lines = text.split("\n")
  const nonEmptyLines = lines.filter((line) => line.trim().length > 0)
  if (nonEmptyLines.length === 0) return ""

  const minIndent = nonEmptyLines.reduce((currentMin, line) => {
    const indentLength = line.match(/^\s*/)?.[0].length ?? 0
    return Math.min(currentMin, indentLength)
  }, Number.POSITIVE_INFINITY)

  return lines
    .map((line) =>
      line.trim().length > 0 ? line.slice(minIndent) : line
    )
    .join("\n")
    .trim()
}

// Extracts statements declared before the return block in the selected function.
function extractFunctionSetupStatements(functionBlock) {
  const functionBodyMatch = functionBlock.match(
    /function\s+\w+\s*\([^)]*\)\s*\{([\s\S]*)\}$/
  )
  if (!functionBodyMatch) {
    throw new Error("Unable to parse selected function body.")
  }

  const functionBody = functionBodyMatch[1]
  const returnIndex = functionBody.indexOf("return (")
  if (returnIndex < 0) return ""

  return functionBody.slice(0, returnIndex).trimEnd()
}

// Indents each non-empty line of a multiline string by a number of spaces.
function indentMultiline(text, spaces) {
  const prefix = " ".repeat(spaces)
  return text
    .split("\n")
    .map((line) => (line.length > 0 ? `${prefix}${line}` : line))
    .join("\n")
}

// Generates one molecule file from a single payload item.
async function generateSingleMolecule(rawPayload, outputDir = defaultMolecoleDir) {
  const payload = parseMoleculePayload(rawPayload)
  validateMoleculeItem(payload)
  const molecolaCode = validateMolecolaCode(payload.molecola_code)

  const resolvedSourcePath = path.resolve(projectRoot, String(payload.mytsx))
  const sourceText = await readFile(resolvedSourcePath, "utf8")
  const wrapperChildrenBody = extractWrapperChildrenBody(sourceText)
  const childFunctionNames = extractChildFunctionNames(wrapperChildrenBody)
  const requestedChildIndex = Number(payload.childIndex)

  if (!Number.isInteger(requestedChildIndex) || requestedChildIndex < 0) {
    throw new Error(`Invalid childIndex "${payload.childIndex}". It must be a non-negative integer.`)
  }

  const selectedExample = findFunctionByExampleTitle(
    sourceText,
    childFunctionNames,
    String(payload.exampleTitle)
  )
  const innerJsx = extractChildFromExampleContent(
    selectedExample.innerJsx,
    requestedChildIndex
  )
  const setupStatements = extractFunctionSetupStatements(
    selectedExample.functionBlock
  )
  const importBlock = extractImportBlock(sourceText)
  const exportName = toPascalCase(molecolaCode)
  if (!/^[A-Z][A-Za-z0-9]*$/.test(exportName)) {
    throw new Error(
      `Unable to derive a valid export name from "molecola_code" (${molecolaCode}).`
    )
  }
  const outputPath = path.join(outputDir, `${molecolaCode}.tsx`)

  await mkdir(outputDir, { recursive: true })
  if (await fileExists(outputPath)) {
    return {
      status: "skipped",
      outputPath,
      exportName,
      reason: "Output file already exists.",
    }
  }

  const tsxContent = buildMoleculeTsxContent({
    importBlock,
    exportName,
    setupStatements,
    innerJsx,
  })

  await writeFile(outputPath, tsxContent, "utf8")
  return {
    status: "created",
    outputPath,
    exportName,
  }
}

// Runs the CLI entrypoint for single-molecule generation.
async function main() {
  const args = parseCliArgs(process.argv.slice(2))
  const payloadFromArgument = typeof args.payload === "string" ? args.payload : ""
  const payloadFilePath = typeof args["payload-file"] === "string" ? path.resolve(projectRoot, args["payload-file"]) : ""
  const payloadFromFile = payloadFilePath ? await readFile(payloadFilePath, "utf8") : ""
  const rawPayload = payloadFromArgument || payloadFromFile
  if (!rawPayload) {
    throw new Error("Provide one payload source with --payload or --payload-file.")
  }
  const outDir = typeof args["out-dir"] === "string" ? path.resolve(projectRoot, args["out-dir"]) : defaultMolecoleDir

  const result = await generateSingleMolecule(rawPayload, outDir)
  if (result.status === "skipped") {
    console.log(`SKIPPED: ${path.relative(projectRoot, result.outputPath)} (${result.reason})`)
    return
  }

  console.log(`CREATED: ${path.relative(projectRoot, result.outputPath)} (export ${result.exportName})`)
}

await main()

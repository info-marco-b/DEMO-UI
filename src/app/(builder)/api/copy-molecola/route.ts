import { spawn } from "node:child_process"
import { access, copyFile, mkdir } from "node:fs/promises"
import path from "node:path"

interface CopyMolecolaRequestBody {
  fileName?: string
}

interface CopyMolecolaSuccessResponse {
  success: true
  sourcePath: string
  destinationPath: string
  indexPath: string
  scriptOutput: string
}

interface CopyMolecolaErrorResponse {
  success: false
  error: string
}

// Checks whether a file path exists on disk.
async function fileExists(targetPath: string) {
  try {
    await access(targetPath)
    return true
  } catch {
    return false
  }
}

// Validates and normalizes the requested file name sent in POST body.
function normalizeFileName(rawFileName: string) {
  const fileName = rawFileName.trim()
  if (!fileName) throw new Error("fileName is required.")
  if (!fileName.endsWith(".tsx")) throw new Error("fileName must end with .tsx.")
  if (fileName.includes("/") || fileName.includes("\\")) {
    throw new Error("fileName must not include folder separators.")
  }
  if (!/^[A-Za-z0-9._-]+\.tsx$/.test(fileName)) {
    throw new Error("fileName contains unsupported characters.")
  }
  return fileName
}

// Executes the local CLI script that rebuilds index.ts for molecole_sito exports.
async function runMolecoleSitoIndexScript() {
  const scriptPath = path.resolve(
    process.cwd(),
    "src/app/(builder)/_scripts/generate-molecole-sito-index.mjs"
  )
  const timeoutMs = 8_000

  return new Promise<string>((resolve, reject) => {
    const childProcess = spawn(process.execPath, [scriptPath], {
      cwd: process.cwd(),
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    })

    let stdoutBuffer = ""
    let stderrBuffer = ""

    childProcess.stdout.on("data", (chunk) => {
      stdoutBuffer += String(chunk)
    })
    childProcess.stderr.on("data", (chunk) => {
      stderrBuffer += String(chunk)
    })

    const timeoutHandle = setTimeout(() => {
      childProcess.kill("SIGTERM")
      reject(new Error("Molecole sito index script timed out."))
    }, timeoutMs)

    childProcess.on("error", (error) => {
      clearTimeout(timeoutHandle)
      reject(error)
    })

    childProcess.on("close", (exitCode) => {
      clearTimeout(timeoutHandle)
      const combinedOutput = `${stdoutBuffer}\n${stderrBuffer}`.trim()
      if (exitCode !== 0) {
        const message = combinedOutput || `Script failed with exit code ${exitCode}.`
        reject(new Error(message))
        return
      }
      resolve(combinedOutput)
    })
  })
}

// Resolves absolute source and destination paths from environment variables.
function resolveCopyPaths(fileName: string) {
  const sourceDir = process.env.MOLECOLE_PATH
  const destinationDir = process.env.MOLECOLE_SITO_PATH

  if (!sourceDir || !destinationDir) {
    throw new Error("Missing MOLECOLE_PATH or MOLECOLE_SITO_PATH in environment.")
  }

  const normalizedFileName = normalizeFileName(fileName)
  const sourcePath = path.resolve(process.cwd(), sourceDir, normalizedFileName)
  const destinationPath = path.resolve(
    process.cwd(),
    destinationDir,
    normalizedFileName
  )

  return { sourcePath, destinationPath }
}

// Handles POST requests that copy a molecule component into molecole_sito.
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CopyMolecolaRequestBody
    const normalizedFileName = normalizeFileName(body.fileName ?? "")
    const { sourcePath, destinationPath } = resolveCopyPaths(normalizedFileName)

    await mkdir(path.dirname(destinationPath), { recursive: true })
    if (await fileExists(destinationPath)) {
      const errorResponse: CopyMolecolaErrorResponse = {
        success: false,
        error: `File already exists in destination: ${normalizedFileName}`,
      }
      return Response.json(errorResponse, { status: 409 })
    }

    await copyFile(sourcePath, destinationPath)
    const scriptOutput = await runMolecoleSitoIndexScript()
    const indexPath = path.join(path.dirname(destinationPath), "index.ts")

    const successResponse: CopyMolecolaSuccessResponse = {
      success: true,
      sourcePath,
      destinationPath,
      indexPath,
      scriptOutput,
    }

    return Response.json(successResponse, { status: 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected copy error."
    const errorResponse: CopyMolecolaErrorResponse = {
      success: false,
      error: message,
    }

    return Response.json(errorResponse, { status: 400 })
  }
}

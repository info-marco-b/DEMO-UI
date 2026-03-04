"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Sidebar,
  type SidebarItem,
  type SidebarSelectorOption,
} from "@/app/(builder)/_components/molecole/Sidebar"
import * as MolecolePronteComponents from "@/app/(builder)/_components/molecole"
import * as MolecoleSitoComponents from "@/components/molecole_sito"
import { Button } from "@/components/ui/button"
import { PanelLeftIcon, XIcon } from "lucide-react"

const exampleEntries = [
  {
    id: "accordion",
    label: "Accordion",
    tsxPath: "src/app/(builder)/_components/examples/accordion/accordion-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/accordion/accordion-example").then(
        (mod) => mod.AccordionExample
      ),
  },
  {
    id: "alert",
    label: "Alert",
    tsxPath: "src/app/(builder)/_components/examples/alert/alert-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/alert/alert-example").then(
        (mod) => mod.AlertExample
      ),
  },
  {
    id: "alert-dialog",
    label: "Alert Dialog",
    tsxPath: "src/app/(builder)/_components/examples/alert-dialog/alert-dialog-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/alert-dialog/alert-dialog-example").then(
        (mod) => mod.AlertDialogExample
      ),
  },
  {
    id: "avatar",
    label: "Avatar",
    tsxPath: "src/app/(builder)/_components/examples/avatar/avatar-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/avatar/avatar-example").then(
        (mod) => mod.AvatarExample
      ),
  },
  {
    id: "badge",
    label: "Badge",
    tsxPath: "src/app/(builder)/_components/examples/badge/badge-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/badge/badge-example").then(
        (mod) => mod.BadgeExample
      ),
  },
  {
    id: "button",
    label: "Button",
    tsxPath: "src/app/(builder)/_components/examples/button/button-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/button/button-example").then(
        (mod) => mod.ButtonExample
      ),
  },
  {
    id: "button-group",
    label: "Button Group",
    tsxPath: "src/app/(builder)/_components/examples/button-group/button-group-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/button-group/button-group-example").then(
        (mod) => mod.ButtonGroupExample
      ),
  },
  {
    id: "carousel",
    label: "Carousel",
    tsxPath: "src/app/(builder)/_components/examples/carousel/carousel-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/carousel/carousel-example").then(
        (mod) => mod.CarouselExample
      ),
  },
  {
    id: "card",
    label: "Card",
    tsxPath: "src/app/(builder)/_components/examples/card/card-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/card/card-example").then(
        (mod) => mod.CardExample
      ),
  },
  {
    id: "calendar",
    label: "Calendar",
    tsxPath: "src/app/(builder)/_components/examples/calendar/calendar-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/calendar/calendar-example").then(
        (mod) => mod.CalendarExample
      ),
  },
  {
    id: "chart",
    label: "Chart",
    tsxPath: "src/app/(builder)/_components/examples/chart/chart-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/chart/chart-example").then(
        (mod) => mod.ChartExample
      ),
  },
  {
    id: "checkbox",
    label: "Checkbox",
    tsxPath: "src/app/(builder)/_components/examples/checkbox/checkbox-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/checkbox/checkbox-example").then(
        (mod) => mod.CheckboxExample
      ),
  },
  {
    id: "component",
    label: "Component",
    tsxPath: "src/app/(builder)/_components/examples/component/component-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/component/component-example").then(
        (mod) => mod.ComponentExample
      ),
  },
  {
    id: "context-menu",
    label: "Context Menu",
    tsxPath: "src/app/(builder)/_components/examples/context-menu/context-menu-example.tsx",
    loader: () =>
      import(
        "@/app/(builder)/_components/examples/context-menu/context-menu-example"
      ).then((mod) => mod.ContextMenuExample),
  },
  {
    id: "dialog",
    label: "Dialog",
    tsxPath: "src/app/(builder)/_components/examples/dialog/dialog-example.tsx",
    loader: () =>
      import("@/app/(builder)/_components/examples/dialog/dialog-example").then(
        (mod) => mod.DialogExample
      ),
  },
  {
    id: "sidebar-new",
    label: "Sidebar New",
    tsxPath: "src/app/(builder)/_components/examples/sidebar-new/sidebar-new-example.tsx",
    loader: () =>
      import(
        "@/app/(builder)/_components/examples/sidebar-new/sidebar-new-example"
      ).then((mod) => mod.SidebarNewExample),
  },
  {
    id: "sidebar-icon",
    label: "Sidebar Icon",
    tsxPath: "src/app/(builder)/_components/examples/sidebar-icon/sidebar-icon-new-example.tsx",
    loader: () =>
      import(
        "@/app/(builder)/_components/examples/sidebar-icon/sidebar-icon-new-example"
      ).then((mod) => mod.SidebarIconNewExample),
  },
] as const

const sidebarCatalogOptions = [
  {
    id: "examples",
    label: "Esempi",
    group: "Esempi",
  },
  {
    id: "ready-components",
    label: "Componenti Pronti",
    group: "Componenti Pronti",
  },
  {
    id: "site-components",
    label: "Componenti Sito",
    group: "Componenti Sito",
  },
] as const

// Builds normalized entries from exported component modules.
function buildComponentEntries(
  sourceMap: Record<string, unknown>,
  tsxBasePath: string
) {
  return Object.entries(sourceMap)
    .filter(
      ([exportName, exportedValue]) =>
        /^[A-Z]/.test(exportName) && typeof exportedValue === "function"
    )
    .map(([exportName, exportedValue]) => ({
      id: exportName.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
      label: exportName.replace(/([a-z0-9])([A-Z])/g, "$1 $2"),
      tsxPath: `${tsxBasePath}/${exportName}.tsx`,
      component: exportedValue as React.ComponentType,
    }))
}

const readyComponentEntries = buildComponentEntries(
  MolecolePronteComponents,
  "src/app/(builder)/_components/molecole"
)
const siteComponentEntries = buildComponentEntries(
  MolecoleSitoComponents,
  "src/components/molecole_sito"
)

const readyComponentMap = Object.fromEntries(
  readyComponentEntries.map((entry) => [entry.id, entry.component])
) as Record<string, React.ComponentType>
const siteComponentMap = Object.fromEntries(
  siteComponentEntries.map((entry) => [entry.id, entry.component])
) as Record<string, React.ComponentType>

const componentMap = Object.fromEntries(
  exampleEntries.map((entry) => [entry.id, dynamic(entry.loader)])
) as Record<(typeof exampleEntries)[number]["id"], React.ComponentType>

type SidebarCatalogId = (typeof sidebarCatalogOptions)[number]["id"]

// Manages builder page state, inspector interactions, and modal workflows.
function PageBuilder() {
  const [sidebarCatalog, setSidebarCatalog] =
    React.useState<SidebarCatalogId>("examples")
  const [activeId, setActiveId] = React.useState<
    (typeof exampleEntries)[number]["id"]
  >(exampleEntries[0].id)
  const [activeReadyComponentId, setActiveReadyComponentId] = React.useState<string>(
    readyComponentEntries[0]?.id ?? ""
  )
  const [activeSiteComponentId, setActiveSiteComponentId] = React.useState<string>(
    siteComponentEntries[0]?.id ?? ""
  )
  const [isExampleOpen, setIsExampleOpen] = React.useState(false)
  const [isStructureOpen, setIsStructureOpen] = React.useState(false)
  const [isCopyConfirmOpen, setIsCopyConfirmOpen] = React.useState(false)
  const [isCopyResultOpen, setIsCopyResultOpen] = React.useState(false)
  const [isCopySubmitting, setIsCopySubmitting] = React.useState(false)
  const [copyResultMessage, setCopyResultMessage] = React.useState("")
  const [copyResultSuccess, setCopyResultSuccess] = React.useState<boolean | null>(
    null
  )
  const [isModalSidebarOpen, setIsModalSidebarOpen] = React.useState(true)
  const [structureJson, setStructureJson] = React.useState("")
  const [isInspectorEnabled, setIsInspectorEnabled] = React.useState(true)
  const [theme, setTheme] = React.useState<"light" | "dark">("light")
  const [homeMousePosition, setHomeMousePosition] = React.useState<{
    x: number
    y: number
  } | null>(null)
  const [mousePosition, setMousePosition] = React.useState<{
    x: number
    y: number
  } | null>(null)
  const [highlightRect, setHighlightRect] = React.useState<{
    top: number
    left: number
    variantLabel: string
    outerHtml: string
  } | null>(null)
  const hoverHostRef = React.useRef<HTMLDivElement | null>(null)
  const hoveredVariantRef = React.useRef<HTMLElement | null>(null)
  const copyButtonRef = React.useRef<HTMLButtonElement | null>(null)

  const ActivePreviewComponent = React.useMemo(() => {
    if (sidebarCatalog === "examples") return componentMap[activeId]
    if (sidebarCatalog === "site-components") {
      return siteComponentMap[activeSiteComponentId] ?? React.Fragment
    }
    return readyComponentMap[activeReadyComponentId] ?? React.Fragment
  }, [activeId, activeReadyComponentId, activeSiteComponentId, sidebarCatalog])

  const activeExampleEntry = exampleEntries.find((entry) => entry.id === activeId)
  const activeReadyComponentEntry = readyComponentEntries.find(
    (entry) => entry.id === activeReadyComponentId
  )
  const activeSiteComponentEntry = siteComponentEntries.find(
    (entry) => entry.id === activeSiteComponentId
  )
  const activePreviewEntry = React.useMemo(() => {
    if (sidebarCatalog === "examples") return activeExampleEntry
    if (sidebarCatalog === "site-components") return activeSiteComponentEntry
    return activeReadyComponentEntry
  }, [
    activeExampleEntry,
    activeReadyComponentEntry,
    activeSiteComponentEntry,
    sidebarCatalog,
  ])

  const sidebarSectionsForExamples = React.useMemo(() => {
    return [
      {
        title: "Esempi",
        items: exampleEntries.map((entry) => ({
          title: entry.label,
          isActive: entry.id === activeId,
          itemKey: entry.id,
        })),
      },
    ]
  }, [activeId])
  const sidebarSectionsForReadyComponents = React.useMemo(() => {
    return [
      {
        title: "Componenti Pronti",
        items: readyComponentEntries.map((entry) => ({
          title: entry.label,
          isActive: entry.id === activeReadyComponentId,
          itemKey: entry.id,
        })),
      },
    ]
  }, [activeReadyComponentId])
  const sidebarSectionsForSiteComponents = React.useMemo(() => {
    return [
      {
        title: "Componenti Sito",
        items:
          siteComponentEntries.length > 0
            ? siteComponentEntries.map((entry) => ({
                title: entry.label,
                isActive: entry.id === activeSiteComponentId,
                itemKey: entry.id,
              }))
            : [{ title: "Nessun componente disponibile al momento" }],
      },
    ]
  }, [activeSiteComponentId])
  const sidebarSections = React.useMemo(() => {
    if (sidebarCatalog === "examples") return sidebarSectionsForExamples
    if (sidebarCatalog === "site-components") return sidebarSectionsForSiteComponents
    return sidebarSectionsForReadyComponents
  }, [
    sidebarCatalog,
    sidebarSectionsForExamples,
    sidebarSectionsForReadyComponents,
    sidebarSectionsForSiteComponents,
  ])

  // Resets the current hover selection and related overlay coordinates.
  function clearHighlight() {
    hoveredVariantRef.current = null
    setHighlightRect(null)
    setMousePosition(null)
  }

  // Detects layout wrappers that distribute multiple variants in one container.
  function isDistributionWrapper(element: HTMLElement) {
    const className =
      typeof element.className === "string" ? element.className : ""
    const hasLayoutClass =
      className.includes("flex") ||
      className.includes("grid") ||
      className.includes("columns")

    return (
      !element.getAttribute("data-slot") &&
      element.children.length > 1 &&
      hasLayoutClass
    )
  }

  // Resolves the variant element under the pointer inside the example host.
  function resolveVariantElement(target: HTMLElement, host: HTMLElement) {
    const contentElement = target.closest('[data-slot="example-content"]') as
      | HTMLElement
      | null
    if (!contentElement || !host.contains(contentElement)) return null

    const directChildren = Array.from(contentElement.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement
    )

    for (const child of directChildren) {
      if (!child.contains(target)) continue

      if (isDistributionWrapper(child)) {
        const wrappedChildren = Array.from(child.children).filter(
          (wrappedChild): wrappedChild is HTMLElement =>
            wrappedChild instanceof HTMLElement && wrappedChild.contains(target)
        )
        if (wrappedChildren.length > 0) return wrappedChildren[0]
      }

      return child
    }

    return null
  }

  // Computes label and geometry for the highlighted element preview overlay.
  function updateHighlightFromElement(element: HTMLElement | null) {
    if (!element) {
      clearHighlight()
      return
    }

    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      clearHighlight()
      return
    }

    const slotName =
      element.getAttribute("data-slot") ??
      element.getAttribute("data-component") ??
      "variant"
    const variantInfo = [
      element.getAttribute("data-variant")
        ? `variant=${element.getAttribute("data-variant")}`
        : null,
      element.getAttribute("data-size")
        ? `size=${element.getAttribute("data-size")}`
        : null,
    ].filter(Boolean)

    const variantLabel = variantInfo.length
      ? `${slotName} (${variantInfo.join(", ")})`
      : slotName

    hoveredVariantRef.current = element
    setHighlightRect({
      top: rect.top,
      left: rect.left,
      variantLabel,
      outerHtml: element.outerHTML,
    })
  }

  // Tracks pointer movement and updates the currently inspectable variant.
  function handleHoverMove(event: React.MouseEvent<HTMLDivElement>) {
    const host = hoverHostRef.current
    if (!host) return

    const target = event.target as HTMLElement | null
    if (!target) {
      clearHighlight()
      return
    }

    if (copyButtonRef.current?.contains(target)) {
      return
    }

    const hostRect = host.getBoundingClientRect()
    setMousePosition({
      x: event.clientX - hostRect.left + host.scrollLeft,
      y: event.clientY - hostRect.top + host.scrollTop,
    })

    const inspectableElement = resolveVariantElement(target, host)

    if (!inspectableElement || !host.contains(inspectableElement)) {
      clearHighlight()
      return
    }

    if (hoveredVariantRef.current === inspectableElement) {
      return
    }

    updateHighlightFromElement(inspectableElement)
  }

  // Recalculates highlight position when viewport or scroll changes.
  function handleHoverScrollOrResize() {
    updateHighlightFromElement(hoveredVariantRef.current)
  }

  // Clears highlight when leaving the host, except when entering the copy button.
  function handleHoverLeave(event: React.MouseEvent<HTMLDivElement>) {
    const nextTarget = event.relatedTarget as Node | null
    if (nextTarget && copyButtonRef.current?.contains(nextTarget)) {
      return
    }
    clearHighlight()
  }

  // Chooses the most representative component node to clone into the page.
  function resolveComponentNodeFromVariant(variantElement: HTMLElement | null) {
    if (!variantElement) return null

    const ownSlot = variantElement.getAttribute("data-slot")
    if (ownSlot && ownSlot !== "example-content") {
      return variantElement
    }

    const directSlotChild = Array.from(variantElement.children).find(
      (child) =>
        child instanceof HTMLElement &&
        !!child.getAttribute("data-slot") &&
        child.getAttribute("data-slot") !== "example-content"
    )
    if (directSlotChild && directSlotChild instanceof HTMLElement) {
      return directSlotChild
    }

    const anySlotDescendant = variantElement.querySelector("[data-slot]")
    if (anySlotDescendant instanceof HTMLElement) {
      return anySlotDescendant
    }

    return variantElement.firstElementChild instanceof HTMLElement
      ? variantElement.firstElementChild
      : variantElement
  }

  // Reads the title text from the first direct child div of the related example container.
  function resolveExampleTitle(componentNode: HTMLElement | null) {
    if (!componentNode) return ""

    const exampleContainer = componentNode.closest(
      '[data-slot="example"]'
    ) as HTMLElement | null
    if (!exampleContainer) return ""

    const firstChildDiv = Array.from(exampleContainer.children).find(
      (child) => child instanceof HTMLDivElement
    ) as HTMLDivElement | undefined

    return firstChildDiv?.textContent?.trim() ?? ""
  }

  // Resolves the selected child index within the nearest example-content container.
  function resolveChildIndex(componentNode: HTMLElement | null) {
    if (!componentNode) return ""

    const exampleContent = componentNode.closest(
      '[data-slot="example-content"]'
    ) as HTMLElement | null
    if (!exampleContent) return ""

    const directChildren = Array.from(exampleContent.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement
    )

    const foundIndex = directChildren.findIndex(
      (child) => child === componentNode || child.contains(componentNode)
    )

    return foundIndex >= 0 ? String(foundIndex) : ""
  }

  // Copies the hovered component into PAGINA and stores metadata attributes.
  function handleCopyHoveredVariant() {
    const componentNode = resolveComponentNodeFromVariant(hoveredVariantRef.current)
    if (!componentNode && !highlightRect?.outerHtml) return

    const activeSourcePath = activePreviewEntry?.tsxPath ?? ""
    const componentName =
      componentNode?.getAttribute("data-slot") ??
      componentNode?.getAttribute("data-component") ??
      activePreviewEntry?.label ??
      "component"
    const exampleTitle = resolveExampleTitle(componentNode)
    const childIndex = resolveChildIndex(componentNode)
    const now = new Date()
    const pad = (value: number) => String(value).padStart(2, "0")
    const componentId = `COMPO+${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`

    const pagina = document.getElementById("PAGINA")
    if (pagina) {
      const wrapper = document.createElement("div")
      wrapper.id = componentId
      wrapper.setAttribute("myTsx", activeSourcePath)
      wrapper.setAttribute("nome", componentName)
      wrapper.setAttribute("exampleTitle", exampleTitle)
      wrapper.setAttribute("childIndex", childIndex)

      if (componentNode) {
        wrapper.appendChild(componentNode.cloneNode(true))
      } else if (highlightRect?.outerHtml) {
        wrapper.insertAdjacentHTML("beforeend", highlightRect.outerHtml)
      }

      pagina.appendChild(wrapper)
    }
    setIsExampleOpen(false)
  }

  // Extracts the selected component TSX filename from the active preview entry path.
  function resolveActiveComponentFileName() {
    const sourcePath = activePreviewEntry?.tsxPath ?? ""
    const fileName = sourcePath.split(/[\\/]/).pop() ?? ""
    if (!fileName.endsWith(".tsx")) return ""
    return fileName
  }

  // Opens the copy confirmation modal and resets previous result state.
  function handleOpenCopyConfirmModal() {
    setCopyResultMessage("")
    setCopyResultSuccess(null)
    setIsCopyConfirmOpen(true)
  }

  // Calls copy-molecola API and opens a result modal with success or error details.
  async function handleConfirmCopyToSite() {
    const fileName = resolveActiveComponentFileName()
    if (!fileName) {
      setCopyResultSuccess(false)
      setCopyResultMessage("Nessun file .tsx valido selezionato.")
      setIsCopyConfirmOpen(false)
      setIsCopyResultOpen(true)
      return
    }

    setIsCopySubmitting(true)
    try {
      const response = await fetch("/api/copy-molecola", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fileName }),
      })
      const payload = (await response.json()) as
        | {
            success: true
            sourcePath: string
            destinationPath: string
          }
        | {
            success: false
            error: string
          }

      if (!response.ok || !payload.success) {
        const errorMessage = payload.success
          ? "Errore durante la copia del file."
          : payload.error
        setCopyResultSuccess(false)
        setCopyResultMessage(errorMessage)
        return
      }

      setCopyResultSuccess(true)
      setCopyResultMessage(
        `File copiato con successo:\n${fileName}\n\nDestinazione:\n${payload.destinationPath}`
      )
    } catch {
      setCopyResultSuccess(false)
      setCopyResultMessage("Errore di rete durante la chiamata copy-molecola.")
    } finally {
      setIsCopySubmitting(false)
      setIsCopyConfirmOpen(false)
      setIsCopyResultOpen(true)
    }
  }

  // Applies theme state and syncs the root html dark class.
  function handleThemeChange(nextTheme: "light" | "dark") {
    setTheme(nextTheme)
    const html = document.documentElement
    if (nextTheme === "dark") html.classList.add("dark")
    else html.classList.remove("dark")
  }

  // Serializes appended components from PAGINA into the exported structure JSON.
  function buildPageStructureJson() {
    const pagina = document.getElementById("PAGINA")
    // Wraps the JSON array in an object-like block required by current output format.
    const wrapAsRequested = (items: Array<Record<string, string>>) => {
      const arrayJson = JSON.stringify(items, null, 2)
      return `{\n${arrayJson}\n}`
    }

    if (!pagina) {
      setStructureJson(wrapAsRequested([]))
      return
    }

    const componentNodes = Array.from(
      pagina.querySelectorAll(':scope > div[id^="COMPO+"]')
    )

    const payloadItems = componentNodes.map((node) => ({
      id: node.id,
      nome: node.getAttribute("nome") ?? "",
      exampleTitle: node.getAttribute("exampleTitle") ?? "",
      childIndex: node.getAttribute("childIndex") ?? "",
      mytsx: node.getAttribute("myTsx") ?? "",
    }))

    setStructureJson(wrapAsRequested(payloadItems))
  }

  React.useEffect(() => {
    if (!isExampleOpen) {
      clearHighlight()
    }
  }, [
    isExampleOpen,
    activeId,
    activeReadyComponentId,
    activeSiteComponentId,
    sidebarCatalog,
  ])

  React.useEffect(() => {
    if (!isExampleOpen) {
      setIsModalSidebarOpen(true)
    }
  }, [isExampleOpen])

  React.useEffect(() => {
    window.addEventListener("resize", handleHoverScrollOrResize)
    return () => {
      window.removeEventListener("resize", handleHoverScrollOrResize)
    }
  }, [])

  React.useEffect(() => {
    // Toggles inspector mode with Ctrl+Space.
    function handleToggleInspector(event: KeyboardEvent) {
      if (event.ctrlKey && (event.code === "Space" || event.key === " ")) {
        event.preventDefault()
        setIsInspectorEnabled((prev) => !prev)
      }
    }

    window.addEventListener("keydown", handleToggleInspector)
    return () => {
      window.removeEventListener("keydown", handleToggleInspector)
    }
  }, [])

  React.useEffect(() => {
    if (!isInspectorEnabled) {
      clearHighlight()
      setHomeMousePosition(null)
    }
  }, [isInspectorEnabled])

  return (
    <TooltipProvider>
      <ContextMenu>
        <ContextMenuTrigger
          className="block min-h-screen"
          onContextMenuCapture={(event) => {
            if (!isInspectorEnabled) {
              event.stopPropagation()
              event.nativeEvent.stopImmediatePropagation()
              return
            }
          }}
        >
          <main
            id="PAGINA"
            className="bg-background text-foreground min-h-screen"
            onMouseMove={(event) =>
              setHomeMousePosition({ x: event.clientX, y: event.clientY })
            }
          >
            <div className="mx-auto w-full max-w-7xl p-4 md:p-6">
              <p className="text-muted-foreground text-sm">
                Usa il tasto destro per aprire il menu contestuale e scegliere esempio o tema.
              </p>
            </div>

            <Dialog open={isExampleOpen} onOpenChange={setIsExampleOpen}>
              <DialogContent
                showCloseButton={false}
                className="h-[calc(100vh_-_100px)] max-h-[calc(100vh_-_100px)] w-[calc(100vw_-_100px)] max-w-[calc(100vw_-_100px)] sm:max-w-[calc(100vw_-_100px)] overflow-hidden p-0"
                onContextMenuCapture={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                }}
              >
                <div className="flex h-full min-h-0 overflow-hidden">
                  <div
                    className={`border-border transition-[width,opacity] duration-200 ease-linear ${
                      isModalSidebarOpen ? "w-[320px] border-r opacity-100" : "w-0 opacity-0"
                    } overflow-hidden`}
                  >
                    <Sidebar
                      className="h-full max-w-none border-r-0"
                      selectorOptions={sidebarCatalogOptions.map((option) => ({
                        id: option.id,
                        label: option.label,
                        group: option.group,
                      }))}
                      selectedSelectorId={sidebarCatalog}
                      searchPlaceholder={
                        sidebarCatalog === "examples"
                          ? "Cerca esempio..."
                          : "Cerca componente..."
                      }
                      sections={sidebarSections}
                      onSelectorChange={(option: SidebarSelectorOption) => {
                        const nextCatalog = option.id as
                          | (typeof sidebarCatalogOptions)[number]["id"]
                          | undefined
                        if (!nextCatalog) return
                        setSidebarCatalog(nextCatalog)
                      }}
                      onItemSelect={(item: SidebarItem) => {
                        if (sidebarCatalog === "examples") {
                          const targetId = item.itemKey as
                            | (typeof exampleEntries)[number]["id"]
                            | undefined
                          if (!targetId) return
                          setActiveId(targetId)
                          return
                        }

                        const targetComponentId = item.itemKey as string | undefined
                        if (!targetComponentId) return
                        if (sidebarCatalog === "site-components") {
                          setActiveSiteComponentId(targetComponentId)
                          return
                        }
                        if (sidebarCatalog === "ready-components") {
                          setActiveReadyComponentId(targetComponentId)
                          return
                        }
                      }}
                    />
                  </div>
                  <div className="relative flex min-h-0 flex-1 flex-col">
                    <div className="border-border flex h-12 items-center border-b px-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setIsModalSidebarOpen((prev) => !prev)}
                        aria-label={
                          isModalSidebarOpen
                            ? "Chiudi barra esempi"
                            : "Apri barra esempi"
                        }
                      >
                        <PanelLeftIcon />
                      </Button>
                      {sidebarCatalog === "ready-components" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="ml-2"
                          onClick={handleOpenCopyConfirmModal}
                        >
                          Copia nel sito
                        </Button>
                      )}
                      <DialogTitle className="ml-2 truncate">
                        {activePreviewEntry?.label ?? "Example"}
                      </DialogTitle>
                      <DialogClose asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="ml-auto"
                          aria-label="Chiudi modale esempi"
                        >
                          <XIcon />
                        </Button>
                      </DialogClose>
                    </div>
                    <div
                      ref={hoverHostRef}
                      className="relative h-full min-h-0 overflow-auto px-4 pb-4"
                      onMouseMove={handleHoverMove}
                      onMouseLeave={handleHoverLeave}
                      onScroll={handleHoverScrollOrResize}
                    >
                      <React.Suspense
                        fallback={
                          <div className="text-muted-foreground border-border rounded-lg border border-dashed p-6 text-sm">
                            Caricamento esempio...
                          </div>
                        }
                      >
                        <ActivePreviewComponent />
                      </React.Suspense>
                      {isInspectorEnabled && highlightRect && mousePosition && (
                        <button
                          ref={copyButtonRef}
                          type="button"
                          onMouseMoveCapture={(event) => event.stopPropagation()}
                          onMouseOverCapture={(event) => event.stopPropagation()}
                          onClick={handleCopyHoveredVariant}
                          className="absolute z-[2147483647] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-red-500 bg-red-500/10"
                          style={{
                            left: `${mousePosition.x}px`,
                            top: `${mousePosition.y}px`,
                          }}
                          aria-label="Copia variante sotto il mouse"
                        />
                      )}
                    </div>
                  </div>
                </div>
                {highlightRect && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none fixed z-[130] w-[min(760px,calc(100vw-24px))] max-h-[55vh] overflow-auto rounded-md border border-border bg-background/95 p-3 text-xs shadow-xl backdrop-blur-xs"
                    style={{
                      top: `${Math.max(8, highlightRect.top - 20)}px`,
                      left: `${Math.max(8, highlightRect.left)}px`,
                    }}
                  >
                    <div className="mb-2 font-medium">
                      {activePreviewEntry?.label}: {highlightRect.variantLabel}
                    </div>
                    <div className="border-border bg-card overflow-auto rounded-md border p-3">
                      <div
                        className="*:max-w-full"
                        dangerouslySetInnerHTML={{ __html: highlightRect.outerHtml }}
                      />
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>

            <Dialog open={isStructureOpen} onOpenChange={setIsStructureOpen}>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>Struttura Pagina</DialogTitle>
                </DialogHeader>
                <textarea
                  readOnly
                  value={structureJson}
                  className="border-border bg-background min-h-72 w-full rounded-md border p-3 font-mono text-xs outline-none"
                />
                <DialogFooter>
                  <button
                    type="button"
                    className="border-border hover:bg-muted rounded-md border px-3 py-1.5 text-sm"
                    onClick={() => setIsStructureOpen(false)}
                  >
                    Close
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isCopyConfirmOpen} onOpenChange={setIsCopyConfirmOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Conferma copia file</DialogTitle>
                </DialogHeader>
                <p className="text-muted-foreground text-sm">
                  Vuoi copiare il file componente selezionato nel sito?
                  <br />
                  <span className="text-foreground font-mono">
                    {resolveActiveComponentFileName() || "file non disponibile"}
                  </span>
                </p>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCopyConfirmOpen(false)}
                    disabled={isCopySubmitting}
                  >
                    Annulla
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmCopyToSite}
                    disabled={isCopySubmitting}
                  >
                    {isCopySubmitting ? "Copia in corso..." : "Conferma copia"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isCopyResultOpen} onOpenChange={setIsCopyResultOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Esito copia nel sito</DialogTitle>
                </DialogHeader>
                <p
                  className={`text-sm whitespace-pre-line ${
                    copyResultSuccess ? "text-emerald-600" : "text-destructive"
                  }`}
                >
                  {copyResultMessage || "Nessun esito disponibile."}
                </p>
                <DialogFooter>
                  <Button type="button" onClick={() => setIsCopyResultOpen(false)}>
                    Chiudi
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </main>
        </ContextMenuTrigger>
        {!isExampleOpen && (
          <ContextMenuContent>
            <ContextMenuGroup>
              <ContextMenuItem
                onSelect={() => {
                  buildPageStructureJson()
                  setIsStructureOpen(true)
                }}
              >
                Struttura pagina
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => setIsExampleOpen(true)}>
                Esempi
              </ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Tema</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuGroup>
                    <ContextMenuItem onSelect={() => handleThemeChange("dark")}>
                      Dark {theme === "dark" ? "✓" : ""}
                    </ContextMenuItem>
                    <ContextMenuItem onSelect={() => handleThemeChange("light")}>
                      Light {theme === "light" ? "✓" : ""}
                    </ContextMenuItem>
                  </ContextMenuGroup>
                </ContextMenuSubContent>
              </ContextMenuSub>
            </ContextMenuGroup>
          </ContextMenuContent>
        )}
      </ContextMenu>
      {isInspectorEnabled && homeMousePosition && !isExampleOpen && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[2147483647] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-red-500 bg-red-500/10"
          style={{
            left: `${homeMousePosition.x}px`,
            top: `${homeMousePosition.y}px`,
          }}
        />
      )}
    </TooltipProvider>
  )
}

export { PageBuilder }

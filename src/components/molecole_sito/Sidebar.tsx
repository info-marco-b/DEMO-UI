"use client"

import * as React from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { CheckIcon, ChevronsUpDownIcon, SearchIcon } from "lucide-react"

type SidebarItem = {
  title: string
  isActive?: boolean
  itemKey?: string
}

type SidebarSection = {
  title: string
  items: SidebarItem[]
}

type SidebarProps = {
  versions?: string[]
  selectorOptions?: SidebarSelectorOption[]
  selectedSelectorId?: string
  sections?: SidebarSection[]
  searchPlaceholder?: string
  className?: string
  onItemSelect?: (item: SidebarItem) => void
  onSelectorChange?: (option: SidebarSelectorOption) => void
}

type SidebarSelectorOption = {
  id: string
  label: string
  group: string
}

const defaultSidebarSections: SidebarSection[] = [
  {
    title: "Getting Started",
    items: [
      { title: "Installation", isActive: false },
      { title: "Project Structure", isActive: false },
    ],
  },
  {
    title: "Build Your Application",
    items: [
      { title: "Routing", isActive: false },
      { title: "Data Fetching", isActive: true },
      { title: "Rendering", isActive: false },
      { title: "Caching", isActive: false },
      { title: "Styling", isActive: false },
      { title: "Optimizing", isActive: false },
      { title: "Configuring", isActive: false },
      { title: "Testing", isActive: false },
      { title: "Authentication", isActive: false },
      { title: "Deploying", isActive: false },
      { title: "Upgrading", isActive: false },
      { title: "Examples", isActive: false },
    ],
  },
  {
    title: "API Reference",
    items: [
      { title: "Components", isActive: false },
      { title: "File Conventions", isActive: false },
      { title: "Functions", isActive: false },
      { title: "next.config.js Options", isActive: false },
      { title: "CLI", isActive: false },
      { title: "Edge Runtime", isActive: false },
    ],
  },
  {
    title: "Architecture",
    items: [
      { title: "Accessibility", isActive: false },
      { title: "Fast Refresh", isActive: false },
      { title: "Next.js Compiler", isActive: false },
      { title: "Supported Browsers", isActive: false },
      { title: "Turbopack", isActive: false },
    ],
  },
]

const defaultSidebarVersions = ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"]

// Renders the sidebar molecule with defaults extracted from Sidebar New example.
function Sidebar({
  versions = defaultSidebarVersions,
  selectorOptions,
  selectedSelectorId,
  sections = defaultSidebarSections,
  searchPlaceholder = "Search the docs...",
  className = "",
  onItemSelect,
  onSelectorChange,
}: SidebarProps) {
  const normalizedSelectorOptions = React.useMemo(() => {
    if (selectorOptions && selectorOptions.length > 0) return selectorOptions
    return versions.map((version) => ({
      id: version,
      label: `v${version}`,
      group: "Versions",
    }))
  }, [selectorOptions, versions])
  const [internalSelectedSelectorId, setInternalSelectedSelectorId] = React.useState(
    normalizedSelectorOptions[0]?.id ?? ""
  )
  const [searchQuery, setSearchQuery] = React.useState("")
  const effectiveSelectedSelectorId =
    selectedSelectorId ?? internalSelectedSelectorId
  const selectedSelectorOption =
    normalizedSelectorOptions.find(
      (option) => option.id === effectiveSelectedSelectorId
    ) ?? normalizedSelectorOptions[0]
  const groupedSelectorOptions = React.useMemo(() => {
    return normalizedSelectorOptions.reduce<Record<string, SidebarSelectorOption[]>>(
      (accumulator, option) => {
        if (!accumulator[option.group]) accumulator[option.group] = []
        accumulator[option.group].push(option)
        return accumulator
      },
      {}
    )
  }, [normalizedSelectorOptions])
  const groupedSelectorEntries = React.useMemo(
    () => Object.entries(groupedSelectorOptions),
    [groupedSelectorOptions]
  )
  const filteredSections = React.useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    if (!normalizedQuery) return sections

    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) =>
          item.title.toLowerCase().includes(normalizedQuery)
        ),
      }))
      .filter((section) => section.items.length > 0)
  }, [sections, searchQuery])

  return (
    <div
      data-slot="sidebar"
      data-state="expanded"
      data-collapsible=""
      data-variant="sidebar"
      data-side="left"
      className={`group peer text-sidebar-foreground min-h-[540px] w-full max-w-xs border-r ${className}`.trim()}
    >
      <div data-slot="sidebar-container" data-side="left" className="h-full w-full">
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="bg-sidebar flex h-full w-full flex-col"
        >
          <div data-slot="sidebar-header" data-sidebar="header" className="gap-2 p-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="data-open:bg-secondary data-open:text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground h-12 w-full justify-between rounded-[calc(var(--radius-sm)+2px)] px-2 text-left text-xs"
                >
                  <div className="text-left">
                    <div className="text-sm font-medium">
                      {selectedSelectorOption?.label ?? "Documentation"}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      {selectedSelectorOption?.group ?? "Catalog"}
                    </p>
                  </div>
                  <ChevronsUpDownIcon className="size-4 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-[var(--radix-popper-anchor-width)]"
              >
                {groupedSelectorEntries.map(([groupLabel, options], index) => (
                  <React.Fragment key={groupLabel}>
                    {index > 0 && <DropdownMenuSeparator />}
                    <DropdownMenuLabel>{groupLabel}</DropdownMenuLabel>
                    <DropdownMenuGroup>
                      {options.map((option) => (
                        <DropdownMenuItem
                          key={option.id}
                          onSelect={() => {
                            if (!selectedSelectorId) {
                              setInternalSelectedSelectorId(option.id)
                            }
                            onSelectorChange?.(option)
                          }}
                        >
                          {option.label}
                          {option.id === effectiveSelectedSelectorId && (
                            <CheckIcon className="ml-auto size-4" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </React.Fragment>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="relative">
              <label htmlFor="sidebar-molecule-search" className="sr-only">
                Search
              </label>
              <input
                id="sidebar-molecule-search"
                data-slot="sidebar-input"
                className="bg-muted/20 border-input h-8 w-full rounded-md border pl-8 text-sm"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2" />
            </div>
          </div>

          <div data-slot="sidebar-content" data-sidebar="content" className="flex-1 overflow-auto">
            {filteredSections.map((section) => (
              <div
                key={section.title}
                data-slot="sidebar-group"
                data-sidebar="group"
                className="relative flex w-full min-w-0 flex-col px-2 py-1"
              >
                <div
                  data-slot="sidebar-group-label"
                  data-sidebar="group-label"
                  className="text-sidebar-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-2 text-xs outline-hidden transition-[margin,opacity] duration-200 ease-linear"
                >
                  {section.title}
                </div>
                <div data-slot="sidebar-group-content" data-sidebar="group-content">
                  <ul data-slot="sidebar-menu" data-sidebar="menu" className="flex flex-col gap-px">
                    {section.items.map((item) => (
                      <li
                        key={item.title}
                        data-slot="sidebar-menu-item"
                        data-sidebar="menu-item"
                        className="group/menu-item relative"
                      >
                        <button
                          type="button"
                          data-slot="sidebar-menu-button"
                          data-sidebar="menu-button"
                          data-size="default"
                          data-active={item.isActive ? "true" : "false"}
                          className="ring-sidebar-ring active:bg-secondary active:text-secondary-foreground data-[active=true]:bg-secondary data-[active=true]:text-secondary-foreground data-[active=true]:font-medium hover:bg-secondary hover:text-secondary-foreground flex h-8 w-full items-center gap-2 overflow-hidden rounded-[calc(var(--radius-sm)+2px)] p-2 text-xs outline-hidden transition-[width,height,padding] [&>span:last-child]:truncate [&_svg]:size-4 [&_svg]:shrink-0"
                          onClick={() => onItemSelect?.(item)}
                        >
                          {item.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export { Sidebar }
export type { SidebarProps, SidebarItem, SidebarSection, SidebarSelectorOption }

"use client"

import { useMemo, useState } from "react"

import { Input } from "@/components/ui/input"

export default function PartnerIndex({ names }: { names: string[] }) {
  const [query, setQuery] = useState("")
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return names
    return names.filter((name) => name.toLowerCase().includes(needle))
  }, [names, query])

  return (
    <div>
      <label htmlFor="partner-search" className="block text-sm font-medium text-heading">
        Search the index
      </label>
      <Input
        id="partner-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mt-2 max-w-md"
        placeholder="Vendor or product name"
      />
      <p className="mt-3 text-[13px] text-muted-foreground">
        Showing {filtered.length} of {names.length}
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 lg:grid-cols-4">
        {filtered.map((name) => (
          <li key={name} className="text-sm text-heading">
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}

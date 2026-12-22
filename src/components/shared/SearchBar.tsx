"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type SearchBarProps = {
  defaultValue?: string
  placeholder?: string
  size?: "default" | "large"
  className?: string
}

/**
 * Reusable product search form. Submitting sends the visitor to
 * /explore?search=<query> (or /explore when the field is empty).
 */
export function SearchBar({
  defaultValue = "",
  placeholder = "Search products, creators or software...",
  size = "default",
  className,
}: SearchBarProps) {
  const router = useRouter()
  const [query, setQuery] = useState(defaultValue)
  const isLarge = size === "large"

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const text = query.trim()
    if (text) {
      router.push(`/explore?search=${encodeURIComponent(text)}`)
    } else {
      router.push("/explore")
    }
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full items-center rounded-full border border-border bg-card shadow-sm transition-all duration-200 focus-within:border-primary/60 focus-within:shadow-md focus-within:ring-3 focus-within:ring-primary/15",
        isLarge
          ? "h-14 gap-1.5 p-2 sm:h-16 sm:gap-2 sm:p-2.5"
          : "h-12 gap-1 p-1.5 sm:gap-1.5",
        className
      )}
    >
      <Search
        aria-hidden="true"
        className={cn(
          "shrink-0 text-muted-foreground",
          isLarge ? "ml-2.5 size-5 sm:ml-3.5" : "ml-2 size-4 sm:ml-2.5"
        )}
      />

      <Input
        type="search"
        name="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className={cn(
          "h-full min-w-0 flex-1 border-0 bg-transparent px-0 py-0 focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent",
          isLarge && "text-base md:text-base"
        )}
      />

      <Button
        type="submit"
        size={isLarge ? "default" : "sm"}
        aria-label="Search products"
        className={cn("shrink-0", isLarge && "h-10 px-4 sm:h-11 sm:px-6")}
      >
        {isLarge ? (
          <>
            <Search className="sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </>
        ) : (
          "Search"
        )}
      </Button>
    </form>
  )
}

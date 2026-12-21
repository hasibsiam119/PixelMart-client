import { Logo } from "@/components/layout/Logo"

/** Temporary shell header — replaced by the full responsive Navbar. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container flex h-16 items-center">
        <Logo />
      </div>
    </header>
  )
}

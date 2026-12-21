/** Temporary shell footer — replaced by the full Footer. */
export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="container py-8 text-sm text-muted-foreground">
        © {new Date().getFullYear()} PixelMart
      </div>
    </footer>
  )
}

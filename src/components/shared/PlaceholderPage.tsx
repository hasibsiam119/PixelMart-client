type PlaceholderPageProps = {
  title: string
}

/**
 * Temporary single-heading page used while each route is under construction.
 * It shares the site container, section rhythm and base heading style.
 */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="section-y">
      <div className="container">
        <h1>{title}</h1>
      </div>
    </section>
  )
}

"use client"

/**
 * Last-resort fallback for errors in the root layout. It renders its own
 * document and inline styles because global styles are not available here.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
          background: "#f7f6fb",
          color: "#1b1630",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "28rem",
            padding: "2rem",
            textAlign: "center",
            background: "#ffffff",
            border: "1px solid #e4e1ef",
            borderRadius: "1.5rem",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.5rem" }}>
            Something went wrong
          </h1>
          <p
            style={{
              marginTop: "0.75rem",
              fontSize: "0.875rem",
              lineHeight: 1.6,
              color: "#5f5a75",
            }}
          >
            We could not load this page. Please try again.
          </p>
          {error.digest ? (
            <p
              style={{
                marginTop: "0.75rem",
                fontSize: "0.75rem",
                color: "#5f5a75",
              }}
            >
              Error code: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={retry}
            style={{
              marginTop: "1.5rem",
              padding: "0.75rem 1.5rem",
              border: "none",
              borderRadius: "9999px",
              background: "#6c47ff",
              color: "#ffffff",
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}

"use client";

/** Penangkap error terakhir (layout root gagal). Tanpa font/Tailwind, jadi memakai gaya inline. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, background: "#0d0d0e", color: "#f2eee5", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
          <div>
            <h1 style={{ fontSize: "clamp(2rem,6vw,3.5rem)", margin: 0 }}>Terjadi kesalahan</h1>
            <p style={{ color: "#9c9a95", margin: "16px 0 28px" }}>Situs gagal dimuat. Silakan coba lagi.</p>
            <button
              onClick={reset}
              style={{ minHeight: 48, padding: "0 28px", borderRadius: 999, border: 0, background: "#ff5a1f", color: "#0d0d0e", fontWeight: 700, fontSize: 16, cursor: "pointer" }}
            >
              Coba lagi
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}

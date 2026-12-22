import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Home } from "lucide-react";
import ElectricBorder from "./ElectricBorder";

export default function NotFound() {
  return (
    <main id="main-content" className="relative z-10 min-h-screen flex items-center justify-center px-4 text-center">
      <Helmet>
        <title>404 — Halaman Tidak Ditemukan | Khoyum Masalik</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="max-w-md">
        <p className="font-code text-sm text-(--km-accent) mb-3">Error 404</p>
        <h1 className="font-heading text-6xl md:text-7xl font-bold mb-4">404</h1>
        <h2 className="font-heading text-xl md:text-2xl font-semibold mb-3">
          Halaman tidak ditemukan
        </h2>
        <p className="text-foreground/70 mb-8">
          Halaman yang Anda cari tidak ada, sudah dipindahkan, atau sedang dinonaktifkan.
        </p>
        <ElectricBorder color="#3b82f6" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "inline-block" }}>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground/5 hover:bg-foreground/10 text-foreground font-semibold transition-colors"
          >
            <Home className="w-4 h-4" /> Kembali ke Beranda
          </Link>
        </ElectricBorder>
      </div>
    </main>
  );
}

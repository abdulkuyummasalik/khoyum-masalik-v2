import { useEffect } from "react";
import { Helmet } from "react-helmet";

// Halaman privat (/admin, /login): jangan diindeks mesin pencari.
export default function NoIndex({ title = "Admin | Khoyum Masalik" }) {
  useEffect(() => {
    document.querySelectorAll("[data-static-seo]").forEach((el) => el.remove());
  }, []);
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
}

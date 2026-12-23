"use client";
import { createElement, useEffect, useState } from "react";
import { staticSi, staticLucide, loadSiIcon, loadLucideIcon } from "@/admin/lib/iconRegistry";

function useResolvedIcon(name, statics, loader, fallbackName) {
  const [loaded, setLoaded] = useState(null);
  const known = statics[name];

  useEffect(() => {
    if (known) return;
    let cancelled = false;
    loader(name)
      .then((Comp) => {
        if (!cancelled) setLoaded(() => Comp);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [name, known, loader, fallbackName]);

  return known || loaded || statics[fallbackName] || null;
}

// Ikon Simple Icons (react-icons/si) berdasarkan nama string dari Firestore
export function SiIcon({ name, ...props }) {
  const Icon = useResolvedIcon(name, staticSi, loadSiIcon, "SiActigraph");
  return Icon ? createElement(Icon, { "aria-hidden": "true", ...props }) : null;
}

// Ikon Lucide berdasarkan nama string dari Firestore
export function LucideIcon({ name, ...props }) {
  const Icon = useResolvedIcon(name, staticLucide, loadLucideIcon, "HelpCircle");
  return Icon ? createElement(Icon, { "aria-hidden": "true", ...props }) : null;
}

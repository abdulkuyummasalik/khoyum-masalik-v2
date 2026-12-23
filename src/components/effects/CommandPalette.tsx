"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { PaletteContact, PaletteNav } from "./CommandPaletteDialog";

const Dialog = dynamic(() => import("./CommandPaletteDialog"), { ssr: false });

export const PALETTE_EVENT = "km:palette";

/** Pendengar Ctrl/Cmd+K (dan event km:palette). Isi dialog dimuat lazy saat pertama dibuka. */
export function CommandPalette({ contact, nav }: { contact: PaletteContact; nav: PaletteNav }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const evt = () => setOpen(true);
    window.addEventListener("keydown", key);
    window.addEventListener(PALETTE_EVENT, evt);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener(PALETTE_EVENT, evt);
    };
  }, []);
  return open ? <Dialog contact={contact} nav={nav} onClose={() => setOpen(false)} /> : null;
}

"use client";
import { CardTilt } from "./CardTilt";
import { Cursor } from "./Cursor";
import { Magnetic } from "./Magnetic";

/** Efek khusus mouse/trackpad: dimuat hanya di perangkat pointer halus (bukan layar sentuh). */
export default function PointerEffects() {
  return (
    <>
      <Cursor />
      <Magnetic />
      <CardTilt />
    </>
  );
}

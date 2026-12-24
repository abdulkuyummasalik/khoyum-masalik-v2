import type { ReactNode } from "react";
import { layerAttrs, type LayerOpts } from "@/lib/layer-attrs";

type Props = LayerOpts & {
  className?: string;
  children?: ReactNode;
  /** Elemen dekoratif: aria-hidden dan tidak menangkap pointer. */
  decor?: boolean;
};

/**
 * Satu lapisan parallax. Bergerak bersama lapisan lain di dalam section ber-`data-m="layers"` (atau hero) dalam satu
 * timeline. Server component: hanya menulis atribut data-*; gerak dijalankan MotionRoot. Tanpa JS / reduced-motion
 * lapisan diam di tempat aslinya. Dekoratif: gunakan `decor` (aria-hidden, pointer-events none).
 */
export function ParallaxLayer({ children, className = "", decor, ...opts }: Props) {
  return (
    <div
      {...layerAttrs(opts)}
      className={`${decor ? "pointer-events-none " : ""}${className}`.trim() || undefined}
      aria-hidden={decor ? true : undefined}
    >
      {children}
    </div>
  );
}

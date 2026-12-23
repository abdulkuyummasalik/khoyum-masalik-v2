"use client";
/**
 * Bingkai statis (pengganti efek canvas lama).
 * API props dipertahankan agar semua pemakai tetap jalan; `color`, `speed`, `chaos` diabaikan —
 * tampilan seragam: garis tipis netral, aksen saat hover/fokus.
 */
const ElectricBorder = ({ children, borderRadius = 12, className, style }) => (
  <div
    className={`km-frame relative ${className ?? ""}`}
    style={{ borderRadius, ...style }}
  >
    {children}
  </div>
);

export default ElectricBorder;

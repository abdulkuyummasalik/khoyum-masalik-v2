import { describe, expect, it } from "vitest";
import { PRELOAD } from "@/lib/motion";
import { PRELOAD_TASKS, currentLabel, isComplete, milestone, nextDisplay, rawProgress, type PreloadTaskId } from "@/lib/preload-progress";
import { clipTitle, destinationOf } from "@/lib/page-titles";

const ids = PRELOAD_TASKS.map((t) => t.id);
const set = (...xs: PreloadTaskId[]) => new Set<PreloadTaskId>(xs);

describe("rawProgress", () => {
  it("0 tanpa tugas, 100 bila semua selesai, bobot menjumlah ke 100", () => {
    expect(PRELOAD_TASKS.reduce((n, t) => n + t.weight, 0)).toBe(100);
    expect(rawProgress(set())).toBe(0);
    expect(rawProgress(set(...ids))).toBe(100);
  });
  it("menjumlah bobot tugas selesai", () => {
    expect(rawProgress(set("fonts"))).toBe(25);
    expect(rawProgress(set("fonts", "image", "load"))).toBe(60);
  });
  it("label mengikuti tugas pertama yang belum selesai, lalu 'Hampir siap'", () => {
    expect(currentLabel(set())).toBe("Memuat font");
    expect(currentLabel(set("fonts"))).toBe("Menyiapkan gambar");
    expect(currentLabel(set("fonts", "image", "load"))).toBe("Menyiapkan efek");
    expect(currentLabel(set("fonts", "image", "load", "motion"))).toBe("Hampir siap");
  });
});

describe("nextDisplay", () => {
  const run = (rawAt: (t: number) => number, until = 6000, step = 16, forcedAt = Infinity) => {
    let shown = 0;
    const out: number[] = [];
    let hit100 = -1;
    for (let t = step; t <= until; t += step) {
      const next = nextDisplay(shown, { raw: rawAt(t), elapsed: t, dt: step, forced: t >= forcedAt });
      out.push(next);
      shown = next;
      if (hit100 < 0 && isComplete(next)) hit100 = t;
    }
    return { out, hit100 };
  };

  it("naik monoton (tidak pernah mundur)", () => {
    const { out } = run((t) => Math.min(100, t / 20));
    for (let i = 1; i < out.length; i++) expect(out[i]).toBeGreaterThanOrEqual(out[i - 1]);
  });
  it("koneksi cepat (semua tugas selesai di 100 ms): 100 tidak lebih cepat dari minimum dan ≤ minimum + 300 ms", () => {
    const { hit100 } = run(() => 100);
    expect(hit100).toBeGreaterThanOrEqual(PRELOAD.min - 40);
    expect(hit100).toBeLessThanOrEqual(PRELOAD.min + 300);
  });
  it("tidak mencapai 100 selama tugas belum selesai (tanpa paksa)", () => {
    const { out } = run(() => 75, 8000);
    expect(Math.max(...out)).toBeLessThanOrEqual(75);
  });
  it("mencapai 100 hanya setelah tugas terakhir selesai (tugas lambat di 3 dtk)", () => {
    const { hit100 } = run((t) => (t < 3000 ? 60 : 100), 6000);
    expect(hit100).toBeGreaterThanOrEqual(3000);
  });
  it("batas maksimum memaksa 100 walau tugas belum selesai", () => {
    const { hit100 } = run(() => 20, 6000, 16, PRELOAD.max);
    expect(hit100).toBeGreaterThanOrEqual(PRELOAD.max);
    expect(hit100).toBeLessThanOrEqual(PRELOAD.max + 800);
  });
  it("dt nol atau negatif tidak merusak nilai", () => {
    expect(nextDisplay(40, { raw: 100, elapsed: 5000, dt: 0 })).toBe(40);
    expect(nextDisplay(40, { raw: 100, elapsed: 5000, dt: -5 })).toBe(40);
  });
});

describe("milestone", () => {
  it("hanya 0, 50, 100", () => {
    expect([0, 10, 49.9, 50, 99, 100].map(milestone)).toEqual([0, 0, 0, 50, 50, 100]);
  });
});

describe("page-titles", () => {
  it("halaman daftar memakai nama bagian", () => {
    expect(destinationOf("/").title).toBe("BERANDA");
    expect(destinationOf("/projects").title).toBe("PROYEK");
    expect(destinationOf("/blog").title).toBe("TULISAN");
    expect(destinationOf("/gallery").title).toBe("GALERI");
  });
  it("detail memakai judul tautan, atau slug bila tidak ada", () => {
    expect(destinationOf("/projects/sehati-app", "SEHATI: Sehat & Bergizi").title).toBe("SEHATI: SEHAT & BERGIZI");
    expect(destinationOf("/blog/checklist-uat-sit").title).toBe("CHECKLIST UAT SIT");
    expect(destinationOf("/blog/x").section).toBe("Tulisan");
  });
  it("judul panjang dipotong rapi di batas kata", () => {
    const t = clipTitle("Checklist UAT dan SIT untuk migrasi IBM Maximo 7 ke MAS 9: yang saya pelajari", 28);
    expect(t.endsWith("…")).toBe(true);
    expect(t.length).toBeLessThanOrEqual(29);
    expect(t).not.toMatch(/\s…$/);
    expect(clipTitle("Pendek")).toBe("Pendek");
  });
});

// Hanya tautan http(s) yang valid yang layak ditampilkan (hindari "#" / kosong → tautan rusak)
export const isHttpUrl = (u) => typeof u === "string" && /^https?:\/\/\S+$/i.test(u.trim());

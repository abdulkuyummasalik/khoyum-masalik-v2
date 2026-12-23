// Pembersih nilai form: "#" atau kosong dianggap tidak ada link.
export const cleanUrl = (v) => {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "#" ? "" : s;
};

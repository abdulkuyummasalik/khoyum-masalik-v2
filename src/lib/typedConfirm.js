// Bus kecil untuk memicu dialog "ketik untuk konfirmasi" (lihat ui/TypeToConfirm.jsx).
// Pemakaian: typedConfirm("projects", { description, action: { onClick } })
let handler = null;

export function registerTypedConfirmHandler(fn) {
  handler = fn;
  return () => {
    if (handler === fn) handler = null;
  };
}

export function typedConfirm(phrase, options = {}) {
  if (!handler) {
    console.error("TypeToConfirmHost belum dipasang; aksi dibatalkan.");
    return;
  }
  handler({ phrase, ...options });
}

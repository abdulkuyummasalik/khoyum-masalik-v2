import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

// Pengaman aksi berbahaya (Seed/Reset): pengguna harus mengetik frasa (nama modul)
// sebelum aksi dijalankan. Pemakaian:
//   typedConfirm("projects", { description, action: { onClick }, cancel })
// <TypeToConfirmHost /> dipasang sekali di AdminLayout.

let listener = null;

export function typedConfirm(phrase, options = {}) {
  if (!listener) {
    console.error("TypeToConfirmHost belum dipasang; aksi dibatalkan.");
    return;
  }
  listener({ phrase, ...options });
}

export function TypeToConfirmHost() {
  const [req, setReq] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listener = (r) => {
      setText("");
      setReq(r);
    };
    return () => {
      listener = null;
    };
  }, []);

  if (!req) return null;

  const matches = text.trim().toLowerCase() === req.phrase.toLowerCase();
  const close = () => !busy && setReq(null);

  const run = async () => {
    if (!matches || busy) return;
    setBusy(true);
    try {
      await req.action?.onClick?.();
    } finally {
      setBusy(false);
      setReq(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#111111] border border-foreground/10 w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-14 h-14 bg-red-500/10 text-red-500 flex items-center justify-center rounded-full">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground mb-2">Konfirmasi Tindakan</h2>
            <p className="text-sm text-foreground/70">
              {req.description || "Tindakan ini dapat menimpa data yang ada."}
            </p>
          </div>
          <div className="w-full">
            <label className="text-xs font-medium text-foreground/60 block text-left mb-2">
              Ketik <strong>{req.phrase}</strong> untuk melanjutkan:
            </label>
            <input
              autoFocus
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              className="w-full bg-foreground/5 border border-red-500/30 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors"
              placeholder={req.phrase}
            />
          </div>
          <div className="flex gap-3 w-full pt-2">
            <button
              onClick={close}
              className="flex-1 bg-foreground/10 hover:bg-foreground/20 text-foreground py-2.5 rounded-xl font-medium transition-colors text-sm"
            >
              Batal
            </button>
            <button
              onClick={run}
              disabled={!matches || busy}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-medium transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? "Memproses..." : "Lanjutkan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

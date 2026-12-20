import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { auth } from "../../lib/firebaseAuth";
import { useEffect } from "react";
import { toast } from "sonner";
import { Lock, Mail, ArrowRight } from "lucide-react";
import CardGlare from "../../components/CardGlare";
import ElectricBorder from "../../components/ElectricBorder";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/admin";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate(from, { replace: true });
      }
    });
    return () => unsubscribe();
  }, [navigate, from]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Login berhasil!");
      navigate(from, { replace: true });
    } catch (error) {
      console.error(error);
      toast.error("Gagal login. Periksa kembali email dan password Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(900px 600px at 10% 0%, rgba(56,189,248,0.18), transparent 60%), radial-gradient(900px 600px at 90% 100%, rgba(129,140,248,0.20), transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(148,163,184,0.08) 0px, rgba(148,163,184,0.08) 1px, transparent 1px, transparent 26px), repeating-linear-gradient(90deg, rgba(148,163,184,0.06) 0px, rgba(148,163,184,0.06) 1px, transparent 1px, transparent 26px)",
            maskImage: "radial-gradient(700px 700px at 50% 50%, black, transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <CardGlare roundedClass="rounded-[28px]" className="w-full">
          <div className="border border-foreground/10 bg-foreground/[0.04] backdrop-blur-2xl p-8 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.7)] relative overflow-hidden">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(600px 300px at 0% 0%, rgba(45,212,191,0.18), transparent 60%), radial-gradient(500px 260px at 100% 100%, rgba(59,130,246,0.25), transparent 60%)",
                opacity: 0.9,
              }}
            />
            <div className="relative">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl border border-foreground/25 bg-card/80 mb-4 overflow-hidden shadow-xl">
                  <img src="/km.png" alt="Logo" className="w-full h-full object-cover" />
                </div>
                <h1 className="font-heading text-2xl font-bold mb-2">Admin Dashboard</h1>
                <p className="text-sm text-foreground/60">Masuk untuk mengelola portofolio Anda</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground/70 uppercase tracking-wider">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-foreground/5 border border-foreground/10 rounded-xl py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 transition-all"
                      placeholder="admin@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground/70 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-foreground/5 border border-foreground/10 rounded-xl py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <ElectricBorder color="#10b981" speed={1} chaos={0.12} style={{ borderRadius: 12, display: "block" }}>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-400 to-sky-400 hover:from-emerald-500 hover:to-sky-500 text-neutral-950 font-semibold py-3 px-4 rounded-xl transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? "Memverifikasi..." : "Masuk"}
                      {!loading && <ArrowRight className="w-4 h-4" />}
                    </button>
                  </ElectricBorder>
                </div>
              </form>
            </div>
          </div>
        </CardGlare>
      </div>
    </div>
  );
}

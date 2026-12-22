import { useForm, ValidationError } from "@formspree/react";
import ElectricBorder from "./ElectricBorder";
import SectionHeader from "./SectionHeader";
import CardGlare from "./CardGlare";
import { toast } from "sonner";
import { useEffect, useState, useRef, lazy, Suspense } from "react";
// reCAPTCHA (third-party, berat) baru dimuat saat pengguna mulai mengisi form
const ReCAPTCHA = lazy(() => import("react-google-recaptcha"));
import { useSettings } from "../context/SettingsContext";

const Contact = () => {
  const { landing } = useSettings();
  const contactData = landing?.contact;
  const [captchaToken, setCaptchaToken] = useState(null);
  const [captchaRequested, setCaptchaRequested] = useState(false);

  const formspreeId = contactData?.formspreeId || "mvgrkprr";
  const [state, handleSubmit] = useForm(formspreeId);

  const formRef = useRef(null);

  useEffect(() => {
    if (state.succeeded) {
      toast.success("Pesan Anda sudah terkirim! Saya akan membalas secepatnya.");
      if (formRef.current) formRef.current.reset();
    }
    if (state.errors && state.errors.length > 0) {
      toast.error("Gagal mengirim pesan: " + (state.errors[0]?.message || "Terjadi kesalahan."));
    }
  }, [state.succeeded, state.errors]);

  return (
    <section
      id="contact"
      className="w-full text-center py-20 text-foreground relative overflow-hidden scroll-mt-28"
      aria-label="Kontak"
    >
      <div className="km-container text-center">
        <SectionHeader
          titlePrefix="Hubungi"
          titleHighlight="Saya"
          highlightClassName="text-(--km-accent)"
          description="Punya ide proyek atau pertanyaan? Kirim pesan melalui formulir di bawah."
        />
      </div>
      <div className="km-container">
        <CardGlare roundedClass="rounded-2xl">
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            onFocusCapture={() => setCaptchaRequested(true)}
            onPointerEnter={() => setCaptchaRequested(true)}
            className="w-full rounded-2xl overflow-hidden border border-foreground/10 bg-foreground/[0.03] backdrop-blur-sm p-6 md:p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm mb-1 text-foreground/80"
                >
                  Nama
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  required
                  className="w-full rounded-xl bg-foreground/5 border border-foreground/10 focus:border-foreground/20 outline-none px-4 py-3 text-foreground"
                  placeholder="Nama lengkap"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm mb-1 text-foreground/80"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  className="w-full rounded-xl bg-foreground/5 border border-foreground/10 focus:border-foreground/20 outline-none px-4 py-3 text-foreground"
                  placeholder="email@domain.com"
                />
                <ValidationError
                  prefix="Email"
                  field="email"
                  errors={state.errors}
                />
              </div>
            </div>
            <div className="mt-4">
              <label
                htmlFor="subjek"
                className="block text-sm mb-1 text-foreground/80"
              >
                Subjek
              </label>
              <input
                id="subjek"
                type="text"
                name="subjek"
                required
                className="w-full rounded-xl bg-foreground/5 border border-foreground/10 focus:border-foreground/20 outline-none px-4 py-3 text-foreground"
                placeholder="Judul pesan"
              />
            </div>
            <div className="mt-4">
              <label
                htmlFor="message"
                className="block text-sm mb-1 text-foreground/80"
              >
                Pesan
              </label>
              <textarea
                id="message"
                name="message"
                rows="6"
                required
                className="w-full rounded-xl bg-foreground/5 border border-foreground/10 focus:border-foreground/20 outline-none px-4 py-3 text-foreground"
                placeholder="Ceritakan kebutuhan atau pertanyaan Anda"
              />
              <ValidationError
                prefix="Message"
                field="message"
                errors={state.errors}
              />
            </div>
            <div className="mt-4">
              <div className="min-h-[78px]">
                {captchaRequested && (
                  <Suspense fallback={null}>
                    <ReCAPTCHA
                      sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                      theme="dark"
                      onChange={(token) => setCaptchaToken(token)}
                      onExpired={() => setCaptchaToken(null)}
                    />
                  </Suspense>
                )}
              </div>
              {/* Fallback hidden input to ensure Formspree captures the token */}
              {captchaToken && (
                <input type="hidden" name="g-recaptcha-response" value={captchaToken} />
              )}
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="text-sm text-foreground/70">
                Balasan akan dikirim ke email yang Anda masukkan.
              </div>
              <div className="flex gap-3">
                <ElectricBorder color={!captchaToken ? "#555" : "#3b82f6"} speed={1} chaos={0.1} style={{ borderRadius: 12 }}>
                  <button
                    type="submit"
                    disabled={state.submitting || !captchaToken}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-foreground/10 hover:bg-foreground/20 transition-colors border border-foreground/10 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {state.submitting ? "Mengirim..." : "Kirim Pesan"}
                  </button>
                </ElectricBorder>
                <ElectricBorder color="#10b981" speed={1} chaos={0.1} style={{ borderRadius: 12 }}>
                  <a
                    href={`mailto:${contactData?.email || "abdulkuyummasalik@gmail.com"}?subject=Kontak%20Portfolio&body=Halo%2C%20saya%20ingin%20berdiskusi%20tentang%20proyek.`}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-foreground/10 hover:bg-foreground/10 transition-colors"
                  >
                    Email
                  </a>
                </ElectricBorder>
              </div>
            </div>
          </form>
        </CardGlare>
      </div>
    </section>
  );
};

export default Contact;

import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState, lazy, Suspense } from "react";
import {
  Hero,
  About,
  Skills,
  Services,
  Projects,
  ExperienceEducation,
  Gallery,
  Resume,
  Testimonials,
  CTA,
  Contact,
  Blog,
  Certificates,
} from "./sections";
import Navbar from "./components/Navbar";
const Footer = lazy(() => import("./components/Footer"));
import Seo from "./components/Seo";
import { Toaster } from "sonner";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
const SplashCursor = lazy(() => import("./components/SplashCursor"));
const DotGrid = lazy(() => import("./components/DotGrid"));
import PageLoader from "./components/PageLoader";
import NoIndex from "./components/NoIndex";
import { useMediaQuery, REDUCED_MOTION_QUERY, SMALL_OR_TOUCH_QUERY } from "./hooks/useMediaQuery";
const ProjectsPage = lazy(() => import("./components/ProjectsPage"));
const ProjectDetailPage = lazy(() => import("./components/ProjectDetailPage"));
const GalleryPage = lazy(() => import("./components/GalleryPage"));
const GalleryDetailPage = lazy(() => import("./components/GalleryDetailPage"));
const BlogPage = lazy(() => import("./components/BlogPage"));
const BlogDetailPage = lazy(() => import("./components/BlogDetailPage"));
const Login = lazy(() => import("./pages/admin/Login"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const ProjectsAdmin = lazy(() => import("./pages/admin/ProjectsAdmin"));
const GalleryAdmin = lazy(() => import("./pages/admin/GalleryAdmin"));
const ServicesAdmin = lazy(() => import("./pages/admin/ServicesAdmin"));
const BlogAdmin = lazy(() => import("./pages/admin/BlogAdmin"));
const TestimonialsAdmin = lazy(() => import("./pages/admin/TestimonialsAdmin"));
const AboutAdmin = lazy(() => import("./pages/admin/AboutAdmin"));
const SkillsAdmin = lazy(() => import("./pages/admin/SkillsAdmin"));
const ExperienceAdmin = lazy(() => import("./pages/admin/ExperienceAdmin"));
const CertificatesAdmin = lazy(() => import("./pages/admin/CertificatesAdmin"));
const SettingsAdmin = lazy(() => import("./pages/admin/SettingsAdmin"));
const NotFound = lazy(() => import("./components/NotFound"));

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
};

const Home = () => {
  const location = useLocation();
  const { visibility } = useSettings();
  
  // Helper to check visibility (default true if not set)
  const isVisible = (key) => visibility === null || visibility[key] !== false;

  useEffect(() => {
    const target = location.state && location.state.scrollTo;
    if (!target) return;
    const id = target;
    // Section di-lazy-load: tunggu sampai elemen target ter-render (maks ~8 detik)
    let tries = 0;
    let timer;
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (++tries < 80) timer = setTimeout(tryScroll, 100);
    };
    timer = setTimeout(tryScroll, 0);
    return () => clearTimeout(timer);
  }, [location.key, location.state]);

  return (
    <div className="relative z-10">
      <Navbar />
      <Seo pageKey="home" />
      <main id="main-content" tabIndex={-1} className="outline-none">
      {isVisible("hero") && <Hero />}
      <Suspense fallback={<div className="min-h-screen" aria-hidden />}>
      {isVisible("about") && <About />}
      {isVisible("skills") && <Skills />}
      {isVisible("services") && <Services />}
      {isVisible("projects") && <Projects />}
      {isVisible("experience") && <ExperienceEducation />}
      {isVisible("certificates") && <Certificates />}
      {isVisible("gallery") && <Gallery />}
      {isVisible("resume") && <Resume />}
      {isVisible("testimonials") && <Testimonials />}
      {isVisible("blog") && <Blog />}
      {isVisible("contact") && <Contact />}
      {isVisible("cta") && <CTA />}
      </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

const AppContent = () => {
  const location = useLocation();
  const [isInitial, setIsInitial] = useState(true);
  const [prevPath, setPrevPath] = useState(location.pathname);
  const { loading: dataLoading, visibility } = useSettings();
  const isVisible = (key) => visibility === null || visibility[key] !== false;

  // Apabila path berubah dari nilai awal, matikan mode 'initial'
  // (setState saat render dengan guard — pola resmi React untuk state turunan dari props/context)
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname);
    setIsInitial(false);
  }

  // Efek berat (WebGL/canvas) hanya untuk desktop, bukan route app (/admin, /login),
  // dan hanya jika pengguna tidak meminta pengurangan gerak.
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const isSmallOrTouch = useMediaQuery(SMALL_OR_TOUCH_QUERY);
  const isAppRoute = location.pathname.startsWith("/admin") || location.pathname === "/login";
  const fxEnabled = !prefersReducedMotion && !isSmallOrTouch && !isAppRoute;

  const loaderKey = isInitial ? "initial-loader" : `route-loader-${location.pathname}`;

  return (
    <>
      <Toaster theme="dark" position="top-center" richColors />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10001] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-background focus:text-foreground focus:border focus:border-foreground/30"
      >
        Lewati ke konten utama
      </a>
      <ScrollToTop />
      {isAppRoute && <NoIndex />}
      <PageLoader
        key={loaderKey}
        variant={isInitial ? "initial" : "route"}
        isLoading={isInitial ? dataLoading : false}
      />
      <div className="fixed inset-0 z-0 bg-neutral-950">
        {fxEnabled && (
          <Suspense fallback={null}>
            <DotGrid
              dotSize={5}
              gap={15}
              baseColor="#271E37"
              activeColor="#5227FF"
              proximity={120}
              shockRadius={250}
              shockStrength={5}
              resistance={750}
              returnDuration={1.5}
            />
          </Suspense>
        )}
      </div>
      {fxEnabled && (
        <Suspense fallback={null}>
          <SplashCursor
            SPLAT_RADIUS={0.1}
            SPLAT_FORCE={3000}
            DENSITY_DISSIPATION={5.0}
            VELOCITY_DISSIPATION={4.0}
            CURL={0.5}
            COLOR_UPDATE_SPEED={15}
          />
        </Suspense>
      )}
      <Suspense fallback={<PageLoader variant="route" isLoading={true} />}>
        <Routes>
          <Route path="/" element={<Home />} />
        {isVisible("page_projects") && (
          <>
            <Route
              path="/projects"
              element={
                <>
                  <Seo pageKey="projects" />
                  <ProjectsPage />
                </>
              }
            />
            <Route
              path="/projects/:slug"
              element={<ProjectDetailPage />}
            />
          </>
        )}
        
        {isVisible("page_gallery") && (
          <>
            <Route
              path="/gallery"
              element={
                <>
                  <Seo pageKey="gallery" />
                  <GalleryPage />
                </>
              }
            />
            <Route
              path="/gallery/:slug"
              element={<GalleryDetailPage />}
            />
          </>
        )}
        
        {isVisible("page_blog") && (
          <>
            <Route
              path="/blog"
              element={
                <>
                  <Seo pageKey="blog" />
                  <BlogPage />
                </>
              }
            />
            <Route
              path="/blog/:slug"
              element={<BlogDetailPage />}
            />
          </>
        )}
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="projects" element={<ProjectsAdmin />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="services" element={<ServicesAdmin />} />
          <Route path="blog" element={<BlogAdmin />} />
          <Route path="testimonials" element={<TestimonialsAdmin />} />
          <Route path="about" element={<AboutAdmin />} />
          <Route path="skills" element={<SkillsAdmin />} />
          <Route path="experience" element={<ExperienceAdmin />} />
          <Route path="certificates" element={<CertificatesAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </>
  );
};

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </BrowserRouter>
  );
}

export default App;

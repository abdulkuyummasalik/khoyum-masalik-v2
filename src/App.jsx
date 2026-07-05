import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState, useRef, lazy, Suspense } from "react";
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
} from "./sections";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Seo from "./components/Seo";
import { Toaster } from "sonner";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import SplashCursor from "./components/SplashCursor";
import DotGrid from "./components/DotGrid";
import PageLoader from "./components/PageLoader";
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
const SettingsAdmin = lazy(() => import("./pages/admin/SettingsAdmin"));

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
};

const Home = () => {
  const location = useLocation();

  useEffect(() => {
    const target = location.state && location.state.scrollTo;
    if (!target) return;
    const id = target;
    const el = document.getElementById(id);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);
    }
  }, [location.key, location.state]);

  return (
    <main className="relative z-10">
      <Navbar />
      <Seo pageKey="home" />
      <Hero />
      <About />
      <Skills />
      <Services />
      <Projects />
      <ExperienceEducation />
      <Gallery />
      <Resume />
      <Testimonials />
      <Blog />
      <Contact />
      <CTA />
      <Footer />
    </main>
  );
};

const AppContent = () => {
  const location = useLocation();
  const [isInitial, setIsInitial] = useState(true);
  const prevPathRef = useRef(location.pathname);
  const { loading: dataLoading } = useSettings();

  useEffect(() => {
    // Apabila path berubah dari nilai awal, matikan mode 'initial'
    if (location.pathname !== prevPathRef.current) {
      setIsInitial(false);
      prevPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  const loaderKey = isInitial ? "initial-loader" : `route-loader-${location.pathname}`;

  return (
    <>
      <Toaster theme="dark" position="top-center" richColors />
      <ScrollToTop />
      <PageLoader
        key={loaderKey}
        variant={isInitial ? "initial" : "route"}
        isLoading={isInitial ? dataLoading : false}
      />
      <div className="fixed inset-0 z-0 bg-neutral-950">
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
      </div>
      <SplashCursor
        SPLAT_RADIUS={0.1}
        SPLAT_FORCE={3000}
        DENSITY_DISSIPATION={5.0}
        VELOCITY_DISSIPATION={4.0}
        CURL={0.5}
        COLOR_UPDATE_SPEED={15}
      />
      <Suspense fallback={<PageLoader variant="route" isLoading={true} />}>
        <Routes>
          <Route path="/" element={<Home />} />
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
          element={
            <>
              <Seo pageKey="projects" />
              <ProjectDetailPage />
            </>
          }
        />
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
          element={
            <>
              <Seo pageKey="gallery" />
              <GalleryDetailPage />
            </>
          }
        />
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
          element={
            <>
              <Seo pageKey="blog" />
              <BlogDetailPage />
            </>
          }
        />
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
          <Route path="settings" element={<SettingsAdmin />} />
        </Route>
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

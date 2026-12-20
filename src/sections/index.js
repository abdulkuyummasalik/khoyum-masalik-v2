import { lazy } from "react";

// Hero eager (above the fold); section lain di-lazy-load.
export { default as Hero } from "../components/Hero";
export const About = lazy(() => import("../components/About"));
export const Skills = lazy(() => import("../components/Skills"));
export const Projects = lazy(() => import("../components/Projects"));
export const Services = lazy(() => import("../components/Services"));
export const ExperienceEducation = lazy(() => import("../components/ExperienceEducation"));
export const Gallery = lazy(() => import("../components/Gallery"));
export const Resume = lazy(() => import("../components/Resume"));
export const Testimonials = lazy(() => import("../components/Testimonials"));
export const Blog = lazy(() => import("../components/Blog"));
export const CTA = lazy(() => import("../components/CTA"));
export const Contact = lazy(() => import("../components/Contact"));
export const Certificates = lazy(() => import("../components/Certificates"));

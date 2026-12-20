// Registry ikon statis (tree-shaken). Nama ikon berasal dari Firestore, jadi ikon yang
// tidak ada di sini dimuat lewat dynamic import (chunk terpisah) hanya bila dibutuhkan.
import {
  SiBootstrap, SiCpanel, SiCss3, SiExpress, SiFastapi, SiFigma, SiFlutter, SiGit, SiGithub, SiGo, SiHtml5, SiJavascript, SiLaravel, SiMysql, SiNetlify, SiNodedotjs, SiPhp, SiPostgresql, SiPostman, SiPython, SiReact, SiSwagger, SiTailwindcss, SiVercel, SiVuedotjs,
  SiActigraph,
} from "react-icons/si";
import {
  Globe, Server, Zap, Layers, GitBranch, Code, Code2, RefreshCw, Rocket,
  Layout, Database, Shield, HelpCircle,
} from "lucide-react";

export const staticSi = { SiBootstrap, SiCpanel, SiCss3, SiExpress, SiFastapi, SiFigma, SiFlutter, SiGit, SiGithub, SiGo, SiHtml5, SiJavascript, SiLaravel, SiMysql, SiNetlify, SiNodedotjs, SiPhp, SiPostgresql, SiPostman, SiPython, SiReact, SiSwagger, SiTailwindcss, SiVercel, SiVuedotjs, SiActigraph };
export const staticLucide = {
  Globe, Server, Zap, Layers, GitBranch, Code, Code2, RefreshCw, Rocket,
  Layout, Database, Shield, HelpCircle,
};

// Fallback dinamis untuk nama ikon yang tidak ada di registry statis.
// Dimuat dari berkas CJS pack secara langsung (modul berbeda dari impor bernama di atas),
// agar pack lengkap (~5 MB) tidak ikut chunk yang dimuat halaman publik.
export const loadSiIcon = async (name) => {
  const mod = await import("../../node_modules/react-icons/si/index.js");
  const all = mod.default && !mod[name] ? mod.default : mod;
  return all[name] || null;
};

// Lucide: satu chunk kecil per ikon lewat dynamicIconImports (nama PascalCase -> kebab-case)
const toKebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([a-zA-Z])(\d)/g, "$1-$2")
    .toLowerCase();

export const loadLucideIcon = async (name) => {
  const { default: imports } = await import("lucide-react/dynamicIconImports.mjs");
  const importer = imports[toKebab(name)];
  if (!importer) return null;
  const mod = await importer();
  return mod.default || null;
};

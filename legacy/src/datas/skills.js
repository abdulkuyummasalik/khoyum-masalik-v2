export const skillsData = {
  skills: [
    { iconName: "SiHtml5", color: "#E34F26", title: "HTML5", href: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
    { iconName: "SiCss3", color: "#1572B6", title: "CSS3", href: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
    { iconName: "SiJavascript", color: "#F7DF1E", title: "JavaScript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
    { iconName: "SiReact", color: "#61DAFB", title: "React", href: "https://react.dev" },
    { iconName: "SiVuedotjs", color: "#4FC08D", title: "Vue", href: "https://vuejs.org" },
    { iconName: "SiFlutter", color: "#02569B", title: "Flutter", href: "https://flutter.dev" },
    { iconName: "SiTailwindcss", color: "#06B6D4", title: "Tailwind CSS", href: "https://tailwindcss.com" },
    { iconName: "SiBootstrap", color: "#7952B3", title: "Bootstrap", href: "https://getbootstrap.com" },
    { iconName: "SiPhp", color: "#777BB4", title: "PHP", href: "https://www.php.net" },
    { iconName: "SiLaravel", color: "#FF2D20", title: "Laravel", href: "https://laravel.com" },
    { iconName: "SiNodedotjs", color: "#339933", title: "Node.js", href: "https://nodejs.org" },
    { iconName: "SiExpress", color: "#FFFFFF", title: "Express.js", href: "https://expressjs.com" },
    { iconName: "SiGo", color: "#00ADD8", title: "Go", href: "https://go.dev" },
    { iconName: "SiPython", color: "#3776AB", title: "Python", href: "https://www.python.org" },
    { iconName: "SiFastapi", color: "#009688", title: "FastAPI", href: "https://fastapi.tiangolo.com" },
    { iconName: "SiMysql", color: "#4479A1", title: "MySQL", href: "https://www.mysql.com" },
    { iconName: "SiPostgresql", color: "#4169E1", title: "PostgreSQL", href: "https://www.postgresql.org" },
    { iconName: "SiGit", color: "#F05032", title: "Git", href: "https://git-scm.com" },
    { iconName: "SiGithub", color: "#FFFFFF", title: "GitHub", href: "https://github.com" },
    { iconName: "SiPostman", color: "#FF6C37", title: "Postman", href: "https://www.postman.com" },
    { iconName: "SiSwagger", color: "#85EA2D", title: "Swagger", href: "https://swagger.io" },
    { iconName: "SiFigma", color: "#F24E1E", title: "Figma", href: "https://www.figma.com" },
    { iconName: "SiVercel", color: "#FFFFFF", title: "Vercel", href: "https://vercel.com" },
    { iconName: "SiNetlify", color: "#00C7B7", title: "Netlify", href: "https://www.netlify.com" },
    { iconName: "SiCpanel", color: "#FF6C2C", title: "cPanel", href: "https://cpanel.net" },
  ],
  skillGroups: [
    {
      title: "Frontend",
      caption: "UI interaktif, responsif, dan rapi",
      items: ["HTML5", "CSS3", "JavaScript", "React", "Vue", "Flutter", "Tailwind CSS", "Bootstrap"],
      icons: [
        { iconName: "SiHtml5", color: "#E34F26" },
        { iconName: "SiCss3", color: "#1572B6" },
        { iconName: "SiJavascript", color: "#F7DF1E" },
        { iconName: "SiReact", color: "#61DAFB" },
        { iconName: "SiVuedotjs", color: "#4FC08D" }
      ]
    },
    {
      title: "Backend",
      caption: "Membangun API, sistem bisnis, dan layanan backend",
      items: ["PHP", "Laravel", "Node.js", "Express.js", "Go", "Echo", "Python", "FastAPI"],
      icons: [
        { iconName: "SiPhp", color: "#777BB4" },
        { iconName: "SiLaravel", color: "#FF2D20" },
        { iconName: "SiNodedotjs", color: "#339933" },
        { iconName: "SiGo", color: "#00ADD8" },
        { iconName: "SiPython", color: "#3776AB" }
      ]
    },
    {
      title: "Database",
      caption: "Penyimpanan data relasional dan efisien",
      items: ["MySQL", "PostgreSQL"],
      icons: [
        { iconName: "SiMysql", color: "#4479A1" },
        { iconName: "SiPostgresql", color: "#4169E1" }
      ]
    },
    {
      title: "Tools & Version Control",
      caption: "Kolaborasi kode dan pengujian API",
      items: ["Git", "GitHub", "Postman", "Swagger", "Figma"],
      icons: [
        { iconName: "SiGit", color: "#F05032" },
        { iconName: "SiGithub", color: "#FFFFFF" },
        { iconName: "SiPostman", color: "#FF6C37" },
        { iconName: "SiFigma", color: "#F24E1E" }
      ]
    },
    {
      title: "Deployment & Cloud",
      caption: "Rilis aplikasi ke publik dengan mudah",
      items: ["Vercel", "Netlify", "cPanel"],
      icons: [
        { iconName: "SiVercel", color: "#FFFFFF" },
        { iconName: "SiNetlify", color: "#00C7B7" },
        { iconName: "SiCpanel", color: "#FF6C2C" }
      ]
    },
    {
      title: "AI Tools & Productivity",
      caption: "Kolaborasi dan produktivitas dengan AI",
      items: ["Antigravity AI", "Claude"],
      icons: []
    }
  ]
};

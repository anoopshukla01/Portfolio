export const portfolioData = {
  profile: {
    name: "Anoop Shukla",
    titles: ["Web & App Developer", "UI/UX & Graphic Designer"],
    tagline: "I BUILD & DESIGN DIGITAL EXPERIENCES THAT INSPIRE & CONNECT",
    status: "Available for projects",
    bio: "I'm Anoop, a web and app developer, UI/UX and graphic designer, and the founder of Campus Connect and Tecto Mark, crafting elegant, functional and user-centered digital products.",
    location: "Based in Lucknow, India / Working worldwide",
    city: "Lucknow, India",
    email: "anoopbuilds@gmail.com",
    githubUsername: "anoopshukla01",
    githubUrl: "https://github.com/anoopshukla01",
    instagramHandle: "@tf_anooppp",
    instagramUrl: "https://www.instagram.com/tf_anooppp/",
    linkedinName: "Anoop Shukla",
    linkedinUrl: "https://www.linkedin.com/in/anoop-shukla-429028367/",
  },

  projects: [
    {
      id: "campus-connect",
      number: "01",
      title: "Campus Connect",
      category: "Full Stack Web & Mobile App",
      description: "A next-generation student & campus collaboration ecosystem enabling real-time academic networking, peer mentorship, campus event synchronization, and career opportunity hubs.",
      longDescription: "Campus Connect bridges the gap between academic institutions and active student communities. Designed with scalable cloud architecture, intuitive mobile-first touchpoints, and seamless real-time messaging, it empowers thousands of scholars and faculty to coordinate seminars, share resources, and build lifelong networks.",
      tags: ["React & Node.js", "Tailwind CSS", "Real-Time Cloud"],
      githubUrl: "https://github.com/anoopshukla01/CampussConnect",
      liveUrl: "https://github.com/anoopshukla01/CampussConnect",
      metrics: "5,000+ Active Students • 99.8% Uptime • Real-Time Sync",
      accent: "#8A1F37",
      previewGradient: "from-[#2A0810] via-[#1A0A10] to-[#0D070A]",
      imageMockup: "/frames/mobile/frame_0001.jpg"
    },
    {
      id: "tecto-mark",
      number: "02",
      title: "Tecto Mark",
      category: "Digital Agency & Growth Suite",
      description: "A premier creative agency platform and brand acceleration suite featuring high-converting interactive landing pages, algorithmic marketing analytics, and custom design systems.",
      longDescription: "Tecto Mark represents modern editorial design meets data-driven growth. Built for high-growth brands and enterprise clients, the platform provides tailored web applications, signature visual identities, and marketing funnels engineered for maximum conversion and enduring brand equity.",
      tags: ["Next.js & Vite", "GSAP & Three.js", "Brand Strategy"],
      githubUrl: "https://github.com/anoopshukla01/tectomark",
      liveUrl: "https://tectomark.online/",
      metrics: "300% Engagement Lift • 60fps Micro-interactions • Global Clients",
      accent: "#A82B48",
      previewGradient: "from-[#350A15] via-[#1C0B12] to-[#0D070A]",
      imageMockup: "/projects/tectomark.webp"
    },
    {
      id: "shah-maat",
      number: "03",
      title: "Shah-Maat",
      category: "Chess Collective & Cultural Platform",
      description: "The official chess collective web platform for the IIT Madras BS Degree program, blending retro-editorial Indian pop-art aesthetics with tournament arenas, mentorship cohorts, and interactive chess schooling.",
      longDescription: "Built with Next.js 14, GSAP, Lenis smooth scrolling, and Chess.js, Shah-Maat delivers a bold, tactile editorial experience for 1,400+ collegiate players. Features include live tournament countdowns, interactive chessboard lessons, ELO benchmarking cohorts, and custom illustrated sticker art.",
      tags: ["Next.js & TypeScript", "GSAP & Lenis", "Chess.js & Tailwind"],
      githubUrl: "https://github.com/anoopshukla01/shah-maat",
      liveUrl: "https://github.com/anoopshukla01/shah-maat",
      metrics: "1,480+ Members • 48+ Events • 112+ Mentor Sessions",
      accent: "#C75D74",
      previewGradient: "from-[#22060D] via-[#16080E] to-[#0D070A]",
      imageMockup: "/projects/shahmaat.webp"
    }
  ],

  processSteps: [
    {
      step: "01",
      title: "Discover",
      description: "Deep dive into your business vision, audience psychology, and strategic market opportunities."
    },
    {
      step: "02",
      title: "Define",
      description: "Architect the user journeys, wireframe core interactions, and establish measurable technical KPIs."
    },
    {
      step: "03",
      title: "Design",
      description: "Craft bespoke high-fidelity prototypes with editorial typography, rich palette, and tactile motion."
    },
    {
      step: "04",
      title: "Develop",
      description: "Write clean, accessible, 60fps responsive code with smooth scrolling and robust architecture."
    },
    {
      step: "05",
      title: "Deliver",
      description: "Conduct rigorous end-to-end performance audits, deploy globally, and celebrate the launch."
    }
  ],

  services: [
    { id: "web-dev", title: "Web Development", subtitle: "Modern web applications, SPA, Vite/Next.js, 60fps motion" },
    { id: "app-dev", title: "App Development", subtitle: "Cross-platform mobile apps for iOS & Android with Flutter & React Native" },
    { id: "ui-ux", title: "UI/UX Design", subtitle: "Editorial layout, user research, wireframing & high-contrast prototypes" },
    { id: "graphic-design", title: "Graphic Design", subtitle: "Digital assets, brand collateral, editorial art direction & packaging" },
    { id: "logo-design", title: "Logo Design", subtitle: "Timeless visual identities, brand marks & comprehensive style guides" },
    { id: "marketing-strategy", title: "Marketing Strategy", subtitle: "Conversion funnels, audience acquisition & brand scaling systems" }
  ],

  tools: [
    { name: "Figma", category: "Design", icon: "figma" },
    { name: "Canva", category: "Design", icon: "palette" },
    { name: "Cursor", category: "AI IDE", icon: "sparkles" },
    { name: "VS Code", category: "Development", icon: "code" },
    { name: "Flutter", category: "Mobile", icon: "smartphone" },
    { name: "React Native", category: "Mobile", icon: "atom" },
    { name: "Android Studio", category: "Mobile", icon: "terminal" },
    { name: "Notion", category: "Productivity", icon: "book-open" },
    { name: "Antigravity", category: "AI Agentic", icon: "cpu" },
    { name: "Stitch", category: "Creative", icon: "layers" },
    { name: "Google Flow", category: "Cloud & Data", icon: "workflow" }
  ],

  testimonials: [
    {
      id: "1",
      quote: "Anoop transformed our digital brand from a regular website into an unforgettable luxury experience. His attention to detail, motion physics, and user flow is extraordinary.",
      name: "Aryan Kapoor",
      role: "Co-Founder & VP, Nexus Media",
      company: "Nexus Ventures",
      avatarBg: "#8A1F37"
    },
    {
      id: "2",
      quote: "Working with Anoop on Campus Connect was seamless. He not only understands clean engineering but brings world-class visual taste that users immediately fall in love with.",
      name: "Sneha Verma",
      role: "Product Lead",
      company: "EduSphere Labs",
      avatarBg: "#6B1428"
    },
    {
      id: "3",
      quote: "Rarely do you find an engineer who is equally gifted in code and high-fashion editorial design. The animations are silky smooth and conversion rates spiked by 40%.",
      name: "Rohit Singhania",
      role: "Creative Director",
      company: "Velvet Studio",
      avatarBg: "#A82B48"
    }
  ]
};

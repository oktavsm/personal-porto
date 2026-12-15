import { media } from "./media";

export type ProjectStatus = "Deployed" | "In Development" | "Prototype" | "Paused" | "Archived";

export type Project = {
  slug: string;
  title: string;
  ecosystem?: string;
  category: "Android" | "Web" | "Automation" | "AI" | "Networking" | "Academic" | "Utility";
  priority: "Flagship" | "Featured" | "Archive";
  summary: string;
  problem: string;
  solution: string;
  role: string[];
  status: ProjectStatus;
  techStack: string[];
  links: {
    demo?: string;
    github?: string;
    download?: string;
  };
  images: string[];
  learnings: string[];
};

export const projects: Project[] = [
  {
    slug: "predictive-autoscaling-mlops",
    title: "Predictive Autoscaling MLOps",
    category: "AI",
    priority: "Flagship",
    summary:
      "A cloud-native predictive Kubernetes autoscaling platform that forecasts request rates 60 seconds ahead to mitigate pod cold-start latency.",
    problem:
      "Reactive Kubernetes HPA scales only after resource utilization spikes, causing latency degradation while new pods boot and warm up.",
    solution:
      "An end-to-end MLOps pipeline streaming Prometheus telemetry through MLflow, DVC, and a FastAPI inference service to drive proactive Kubernetes scaling policies benchmarked against reactive HPA with k6.",
    role: ["MLOps Engineer", "Cloud & Kubernetes Researcher"],
    status: "In Development",
    techStack: ["Python", "Kubernetes", "Prometheus", "Grafana", "MLflow", "DVC", "FastAPI", "MinIO", "k6"],
    links: {
      github: "https://github.com/oktavsm/predictive-autoscaling-mlops",
    },
    images: [media.mlopsOverviewDark, media.mlopsGrafanaDrift, media.mlopsMlflowRegistry],
    learnings: [
      "Time-series request forecasting for proactive autoscaling",
      "End-to-end MLOps tracking with MLflow and DVC",
      "Multi-node Kubernetes observability and k6 load benchmarking",
    ],
  },
  {
    slug: "wastenot",
    title: "WasteNot",
    ecosystem: "WasteNot",
    category: "Android",
    priority: "Flagship",
    summary:
      "An AI-assisted 3R waste-tracking Android app with offline-first persistence, background sync, and a Go + YOLO/Gemini backend ecosystem.",
    problem:
      "Daily waste sorting and tracking is hard to sustain when users cannot quickly identify waste categories or log items offline.",
    solution:
      "A Jetpack Compose Android app featuring CameraX AI waste scanning, Room offline storage, WorkManager sync, and a companion web landing and APK distribution site backed by a Go API and Python YOLO/Gemini pipeline.",
    role: ["Android Developer", "Full-stack Contributor"],
    status: "Deployed",
    techStack: ["Kotlin", "Jetpack Compose", "CameraX", "Room", "WorkManager", "Retrofit", "Go", "Python", "YOLO", "Gemini API", "React", "TypeScript"],
    links: {
      demo: "https://waste-not.bccdev.id/",
      github: "https://github.com/waste-not-app/waste-not-android",
      download: "https://waste-not.bccdev.id/apk/",
    },
    images: [media.wastenotLanding, media.wastenotDesignSystem, media.wastenotAndroidHome, media.wastenotAndroidAiScan],
    learnings: [
      "Offline-first Android architecture with Room and WorkManager",
      "CameraX capture integrated with YOLO and Gemini inference services",
      "Coordinating Android, Go API, Python AI, and React web deliverables",
    ],
  },
  {
    slug: "agy-tern",
    title: "agy-tern",
    category: "Utility",
    priority: "Flagship",
    summary:
      "A native Tern terminal frontend for the official Antigravity CLI over Agent Client Protocol with streaming replies, diffs, and interactive approvals.",
    problem:
      "Working with agentic coding CLIs over raw terminal output makes reviewing diffs, tool approvals, and task plans noisy and harder to scan.",
    solution:
      "An open-source native terminal interface speaking Agent Client Protocol (ACP) and Tern Surface Protocol, with automated GitHub Releases and checksum-verified updates.",
    role: ["Creator", "Maintainer"],
    status: "Deployed",
    techStack: ["TypeScript", "Node.js", "ACP", "Tern Surface Protocol", "GitHub Actions"],
    links: {
      demo: "https://agy-tern.oktaavsm.xyz",
      github: "https://github.com/oktavsm/agy-tern",
    },
    images: [media.agyTernConversation, media.agyTernReady, media.agyTernApproval],
    learnings: [
      "Protocol-driven terminal UI design over ACP",
      "Streaming output, diff rendering, and interactive approval flows",
      "Automated checksum-verified GitHub release pipelines",
    ],
  },
  {
    slug: "icn-practicum-hub",
    title: "Lab ICN Practicum Hub",
    ecosystem: "ICN Lab",
    category: "Web",
    priority: "Featured",
    summary:
      "A centralized practicum management platform built for the Education Division of ICN Laboratory at FILKOM UB.",
    problem:
      "Practicum schedules, modules, assistant coordination, and student workflows were spread across separate spreadsheets and channels.",
    solution:
      "A SvelteKit and TypeScript web platform consolidating practicum resources, course operations, and lab workflows under a single hub.",
    role: ["Web Developer", "Education Division Staff"],
    status: "Deployed",
    techStack: ["TypeScript", "SvelteKit", "Docker", "Nginx", "Cloudflare"],
    links: {
      demo: "https://icn-lms.mhqif.my.id/praktikum/",
    },
    images: [media.icnLmsLive],
    learnings: [
      "Shipping internal academic operations tools for real lab workflows",
      "Blue-green containerized deployment and CSP hardening",
    ],
  },
  {
    slug: "uap-pkt-autograder",
    title: "UAP Packet Tracer Autograder",
    ecosystem: "ICN Lab",
    category: "Networking",
    priority: "Featured",
    summary:
      "An offline semantic autograder for Cisco Packet Tracer (.pkt/.pka/.zip) exam submissions with CLI, CSV export, and web workbench.",
    problem:
      "Manually inspecting dozens of Packet Tracer topologies, routing tables, VLANs, and ACL configs during lab exams is slow and prone to grading inconsistency.",
    solution:
      "A Python semantic grader that parses Packet Tracer submissions offline, validates network configurations against rubrics, exports CSV gradebooks, and offers a browser workbench for lab assistants.",
    role: ["Creator", "Networking Lab Tooling Developer"],
    status: "Deployed",
    techStack: ["Python", "Cisco Packet Tracer", "CLI", "Web Workbench", "CSV"],
    links: {
      github: "https://github.com/oktavsm/uap-pkt-autograder",
    },
    images: [media.uapPktAutograder],
    learnings: [
      "Parsing and semantically grading network topology artifacts offline",
      "Designing practical grading tools for teaching assistants",
    ],
  },
  {
    slug: "zapfast-mcp",
    title: "ZapFast MCP",
    category: "Automation",
    priority: "Featured",
    summary:
      "A read-only Model Context Protocol (MCP) server written in Rust for querying, searching, and summarizing local ZapFast WhatsApp archives.",
    problem:
      "AI coding and productivity agents lack safe, structured, local-first read access to archived WhatsApp conversations.",
    solution:
      "A fast Rust MCP server exposing read-only search, message inspection, and activity summary tools over local ZapFast databases without touching live messaging credentials.",
    role: ["Creator", "Rust Developer"],
    status: "Deployed",
    techStack: ["Rust", "MCP", "SQLite", "CLI"],
    links: {
      github: "https://github.com/oktavsm/zapfast-mcp",
    },
    images: [media.zapfastSocialCard, media.zapfastDesktop],
    learnings: [
      "Building safe read-only MCP tool servers in Rust",
      "Designing structured search and summary primitives for LLM agents",
    ],
  },
  {
    slug: "agent-conventions",
    title: "Agent Conventions",
    category: "Utility",
    priority: "Featured",
    summary:
      "An opinionated engineering framework and skill management toolkit for AI coding agents across Codex, Claude Code, and Antigravity.",
    problem:
      "Managing reusable skills, conventions, and repo onboarding consistently across multiple AI coding agents causes drift and duplication.",
    solution:
      "A unified Python framework providing a 3-tier skill library, semantic skill discovery, and automated project onboarding conventions.",
    role: ["Creator", "Maintainer"],
    status: "Deployed",
    techStack: ["Python", "CLI", "RAG Embeddings", "Automation"],
    links: {
      github: "https://github.com/oktavsm/agent-conventions",
    },
    images: [media.agentConventionsRepo],
    learnings: [
      "Standardizing cross-agent workflows and skill taxonomies",
      "Semantic retrieval for developer tooling catalogs",
    ],
  },
  {
    slug: "titipin-web",
    title: "Titipin Web",
    ecosystem: "Titipin",
    category: "Web",
    priority: "Flagship",
    summary:
      "A deployed web platform for centralizing jastip and preloved activities around Malang.",
    problem:
      "Jastip and preloved activities are scattered across WhatsApp groups, menfess accounts, Telegram, and Instagram, making discovery and coordination messy.",
    solution:
      "A web app where users can browse, post, and contact sellers or buyers through a clearer centralized flow.",
    role: ["Web Frontend Developer"],
    status: "Deployed",
    techStack: ["React 18", "Vite", "TypeScript", "Tailwind CSS", "shadcn/ui", "Zustand", "TanStack Query", "CI/CD"],
    links: {
      demo: "https://titipin.me",
      github: "https://github.com/titip-in/titip-in-web-fe.git",
    },
    images: [media.titipinLanding, media.titipinDashboard, media.titipinJastip, media.titipinPreloved],
    learnings: ["Product-oriented frontend development", "State and server-state management", "CI/CD workflow"],
  },
  {
    slug: "titipin-android",
    title: "Titipin Android",
    ecosystem: "Titipin",
    category: "Android",
    priority: "Flagship",
    summary:
      "A mobile companion for Titipin built with modern Android development practices.",
    problem:
      "Users need a more native and accessible way to browse jastip and preloved listings from their phone.",
    solution:
      "An Android app with listing flows, authentication, and local-friendly navigation for the same product ecosystem.",
    role: ["Android Developer"],
    status: "Deployed",
    techStack: ["Kotlin", "Jetpack Compose", "Material 3", "Navigation Compose", "Coil", "Hilt", "Retrofit", "Room"],
    links: {
      demo: "https://titipin.me/android",
      github: "https://github.com/titip-in/titip-in-fe.git",
      download: "https://titipin.me/android",
    },
    images: [media.titipinAndroidHome, media.titipinAndroidJastip, media.titipinAndroidPreloved],
    learnings: ["Jetpack Compose architecture", "Mobile product flow", "Android deployment workflow"],
  },
  {
    slug: "n8n-personal-assistant",
    title: "n8n Personal Assistant",
    category: "Automation",
    priority: "Flagship",
    summary:
      "A Dockerized WhatsApp AI assistant orchestrating 16 n8n workflows with PostgreSQL conversation memory, multimodal input, calendar actions, academic alerts, and automated error notifications.",
    problem:
      "Student life requires checking email, LMS, SIAM, attendance, and calendar updates manually across many platforms.",
    solution:
      "A self-hosted suite of 16 n8n workflows connected to WhatsApp, Gemini, and PostgreSQL for contextual memory, multimodal handling, scheduling, and proactive error alerting.",
    role: ["Owner", "Automation Developer"],
    status: "Deployed",
    techStack: ["n8n", "Evolution API", "PostgreSQL", "Gemini API", "Docker Compose", "Express", "Scraping"],
    links: {
      github: "https://github.com/oktavsm/n8n-personal-assistant",
    },
    images: [media.n8nRouter, media.n8nEmail, media.n8nBrone, media.n8nSiam],
    learnings: ["Workflow automation", "Webhook design", "Docker deployment", "AI-assisted productivity"],
  },
  {
    slug: "muel-app",
    title: "MUEL App",
    category: "Android",
    priority: "Featured",
    summary:
      "An emotion and lifestyle monitoring Android app built with Kotlin, Firebase, and Google Cloud.",
    problem:
      "People need a simple way to record daily emotions and understand lifestyle patterns without a complicated interface.",
    solution:
      "A mobile app for emotion logging, personal insight, and cloud-backed data flow.",
    role: ["Android Developer"],
    status: "Prototype",
    techStack: ["Kotlin", "Firebase", "Google Cloud", "Android Studio"],
    links: {
      github: "https://github.com/oktavsm/muel-app",
    },
    images: [media.muel],
    learnings: ["Android UI flow", "Firebase integration", "Health/lifestyle product framing"],
  },
  {
    slug: "dev-playground",
    title: "Oktaavsm Dev Playground",
    category: "Web",
    priority: "Featured",
    summary:
      "A personal playground with APIs, AI daily content, Spotify/Last.fm status, TikSave, and assignment pages.",
    problem:
      "Small experiments often live separately and are hard to discover as part of a developer identity.",
    solution:
      "A deployed playground that collects experiments, APIs, and college assignment pages in one living dev space.",
    role: ["Full-stack Developer"],
    status: "Deployed",
    techStack: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "Nginx", "Docker Compose", "GitHub Actions"],
    links: {
      demo: "https://oktaavsm.bccdev.id",
    },
    images: [media.devPlayground],
    learnings: ["Reverse proxy setup", "API integration", "Dockerized personal deployment"],
  },
  {
    slug: "asclepius",
    title: "Asclepius Skin Cancer Detection",
    category: "AI",
    priority: "Featured",
    summary:
      "An Android app using on-device TensorFlow Lite inference to detect skin cancer indications from gallery images.",
    problem:
      "Cloud-based image analysis can be slower and less privacy-friendly for simple mobile ML use cases.",
    solution:
      "An on-device ML Android submission using TensorFlow Lite, local history, and a practical inference flow.",
    role: ["Android Developer"],
    status: "Prototype",
    techStack: ["Kotlin", "Android XML", "TensorFlow Lite", "Room", "Retrofit"],
    links: {
      github: "https://github.com/oktavsm/dicoding-android-machine-learning",
    },
    images: [media.dicodingMl],
    learnings: ["On-device ML", "Model integration", "Android persistence"],
  },
  {
    slug: "daily-digest",
    title: "Daily Digest",
    category: "Automation",
    priority: "Featured",
    summary:
      "A Python automation that generates daily tech digests, updates a live page, and creates meaningful GitHub activity.",
    problem:
      "Learning notes, daily tech reading, and GitHub profile activity are often disconnected.",
    solution:
      "A cron-based script that summarizes Hacker News, generates learning cards, and publishes a daily page.",
    role: ["Automation Developer"],
    status: "Deployed",
    techStack: ["Python 3.12", "Gemini 2.5 Flash", "Hacker News API", "Cron", "Discord Webhook"],
    links: {
      github: "https://github.com/oktavsm/daily-digest",
    },
    images: [media.dailyDigest],
    learnings: ["Cron automation", "AI summarization", "Publishing lightweight generated content"],
  },
  {
    slug: "dicoding-event",
    title: "Dicoding Event",
    category: "Android",
    priority: "Archive",
    summary:
      "An Android app that fetches Dicoding event data and displays event detail and registration links.",
    problem: "Learning Android fundamentals requires a real API-driven app flow.",
    solution: "A course submission app that practices API fetching, detail pages, and navigation.",
    role: ["Android Developer"],
    status: "Archived",
    techStack: ["Kotlin", "Android XML", "Retrofit"],
    links: {
      github: "https://github.com/oktavsm/dicoding-event",
    },
    images: [media.dicodingEvent],
    learnings: ["REST API consumption", "Android navigation", "Course-based delivery"],
  },
  {
    slug: "ub-faculties",
    title: "UB Faculties",
    category: "Android",
    priority: "Archive",
    summary:
      "A beginner Android app containing faculty and study program information at Universitas Brawijaya.",
    problem: "Beginner Android learning needs a simple but structured information app.",
    solution: "A list-detail Android submission built around UB faculty data.",
    role: ["Android Developer"],
    status: "Archived",
    techStack: ["Kotlin", "Android XML"],
    links: {
      github: "https://github.com/oktavsm/dicoding-ubfaculties",
    },
    images: [media.dicodingUb],
    learnings: ["Android list UI", "Static data modeling", "Beginner Android patterns"],
  },
  {
    slug: "ngiritin",
    title: "Ngiritin",
    category: "Android",
    priority: "Archive",
    summary:
      "A student finance tracker prototype designed for coursework with AI-oriented insight concepts.",
    problem: "Students need an easier way to track spending and understand financial habits.",
    solution: "A prototype Android flow for income, expense, and AI-assisted insight concepts.",
    role: ["Android Developer", "UI Contributor"],
    status: "Prototype",
    techStack: ["Kotlin", "Android XML"],
    links: {
      github: "https://github.com/oktavsm/ngiritin-app",
    },
    images: [media.ngiritin],
    learnings: ["Product requirements", "HCI coursework", "Finance app flow"],
  },
  {
    slug: "web-scraper-automation",
    title: "Web Scraper Automation",
    category: "Utility",
    priority: "Archive",
    summary:
      "A Python and Selenium script for automating participant data verification.",
    problem: "Manual form verification can be repetitive and error-prone.",
    solution: "A browser automation script that checks records and stores results.",
    role: ["Automation Developer"],
    status: "Archived",
    techStack: ["Python", "Selenium"],
    links: {
      github: "https://github.com/oktavsm/FormAutoChecker",
    },
    images: [media.scraper],
    learnings: ["Browser automation", "Data verification", "Small utility design"],
  },
  {
    slug: "youtube-auto-skip-ads",
    title: "YouTube Auto-Skip Ads",
    category: "Utility",
    priority: "Archive",
    summary:
      "A Manifest V3 browser extension that automatically skips YouTube ads using trusted event handling without triggering anti-adblock walls.",
    problem:
      "Traditional adblockers frequently break playback or trigger anti-adblock prompts during study videos.",
    solution:
      "A lightweight Manifest V3 extension that detects skippable ad states and triggers skip controls cleanly.",
    role: ["Creator"],
    status: "Deployed",
    techStack: ["JavaScript", "Chrome Extensions MV3", "DOM API"],
    links: {
      github: "https://github.com/oktavsm/youtube-auto-skip-ads",
    },
    images: [media.youtubeAutoSkipAds],
    learnings: ["Manifest V3 extension architecture", "Resilient DOM observation"],
  },
];

export const featuredProjects = projects.filter((project) => project.priority !== "Archive").slice(0, 6);

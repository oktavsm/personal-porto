import { media } from "./media";

export type Experience = {
  slug: string;
  title: string;
  organization: string;
  period: string;
  category: "Leadership" | "Teaching" | "Scholarship" | "Service" | "Community" | "Technical";
  summary: string;
  responsibilities: string[];
  impact: string[];
  reflection: string;
  values: string[];
  image?: string;
  images?: string[];
};

export const experiences: Experience[] = [
  {
    slug: "uniflow-fullstack-intern",
    title: "Full-stack Developer Intern",
    organization: "Uniflow",
    period: "Apr 2026 - Sep 2026",
    category: "Technical",
    summary:
      "Initiated development of a web-based CRM for business owners, revamping dashboard interfaces, backend metrics controllers, cloud media storage, and standardized UI components.",
    responsibilities: [
      "Initiated web-based CRM development and revamped dashboard frontend and backend controllers for business metrics.",
      "Migrated media storage to Cloudflare R2 and implemented voice-note recording workflows.",
      "Standardized CRM settings interfaces with shadcn/ui and Radix UI across forms, dialogs, switches, and dropdowns.",
    ],
    impact: [
      "Improved dashboard maintainability and component consistency across the CRM settings surface.",
      "Delivered reliable cloud object storage migration and voice-note workflows in production.",
    ],
    reflection:
      "Working on a real CRM taught me that clean architecture and predictable UI standards matter just as much as shipping new features.",
    values: ["Structure", "Usefulness", "Stability"],
    image: media.uniflowCrmDashboard,
    images: [media.uniflowCrmDashboard],
  },
  {
    slug: "gep-beacon-singapore",
    title: "Global Experience Program (GEP) — BEACON Singapore & APIE Camp #12",
    organization: "Tanoto Foundation / SOI Asia & Universitas Brawijaya",
    period: "2026 - Jan 2027",
    category: "Scholarship",
    summary:
      "Selected among the top five TELADAN portfolios for the GEP BEACON international learning exchange in Singapore (2026) and selected participant for APIE Camp #12 in Bali (Jan 2027).",
    responsibilities: [
      "Represented Universitas Brawijaya TELADAN scholars in the BEACON international leadership and learning exchange in Singapore.",
      "Prepared technical and leadership reflections connecting academic research, community impact, and cross-cultural collaboration.",
      "Selected to participate in APIE Camp #12 (SOI Asia & UB) focusing on Internet operations and network engineering.",
    ],
    impact: [
      "Recognized among the top five TELADAN portfolios nationwide for international exchange sponsorship.",
      "Broadened perspective on global engineering standards, leadership, and network infrastructure communities.",
    ],
    reflection:
      "Stepping into international spaces pushed me to articulate my work clearly and connect local engineering problems to global standards.",
    values: ["Perseverance", "Social Intelligence", "Usefulness"],
    image: media.gepSingaporeGroup,
    images: [
      media.gepSingaporeGroup,
      media.gepSingaporeWorkshop,
      media.gepSingaporePrototype,
      media.apieCamp,
    ],
  },
  {
    slug: "pld-ub-volunteer",
    title: "Volunteer Typist",
    organization: "Pusat Layanan Disabilitas Universitas Brawijaya",
    period: "Early university journey",
    category: "Service",
    summary:
      "Supported accessibility by helping lecture information become reachable for students with disabilities.",
    responsibilities: [
      "Provided real-time academic typing support.",
      "Practiced listening carefully and communicating with patience.",
      "Helped turn spoken information into accessible learning support.",
    ],
    impact: [
      "Deepened Okta's empathy and social intelligence.",
      "Became a value carried into the TELADAN scholarship selection and Lead Self journey.",
    ],
    reflection:
      "I learned that support is not always loud or visible. Sometimes, it means making information accessible for someone else.",
    values: ["Empathy", "Social Intelligence", "Usefulness"],
    image: media.pldVolunteer,
  },
  {
    slug: "camp-daniel",
    title: "Project Leader — Camp Daniel",
    organization: "PMK Daniel FILKOM UB",
    period: "Jun 2025 - Nov 2025",
    category: "Leadership",
    summary:
      "Led the full planning and execution of a 3-day welcoming camp for 50+ new Christian students at FILKOM, coordinating 30+ committee staff across six divisions, plus served as Vice Chairperson for Easter Celebration 2025.",
    responsibilities: [
      "Coordinated 30+ staff across six divisions for a 3-day welcoming camp serving 50+ participants.",
      "Built a shared Google Sheets workspace for timelines, task progress, budgeting, schedules, and post-event evaluation.",
      "Served as Vice Chairperson for PMK FILKOM UB Easter Celebration 2025, keeping execution aligned across divisions.",
    ],
    impact: ["Strengthened structured leadership and perseverance.", "Created a clearer flow for the committee and participants."],
    reflection:
      "Leadership was not about being loud. It was about helping people move with clarity.",
    values: ["Structure", "Perseverance", "Stability"],
    image: media.campDaniel,
  },
  {
    slug: "icn-laboratory",
    title: "Education Division Staff",
    organization: "Information Centric Networking Laboratory — FILKOM UB",
    period: "Feb 2026 - Present",
    category: "Technical",
    summary:
      "Configures and troubleshoots Cisco and MikroTik network infrastructure while coordinating teaching assistants, practical sessions, intern mentoring, and module development.",
    responsibilities: [
      "Configure and troubleshoot Cisco and MikroTik devices covering OSPF, VLANs, DHCP, NAT, and wireless networking.",
      "Mentor and assess laboratory interns while coordinating practical sessions and teaching assistant schedules.",
      "Develop and refactor practical modules for Operating Systems and Introduction to Computer Networks courses.",
    ],
    impact: [
      "Selected among ~15 accepted members out of 35 intensive lab interns based on GNS3 topology and enterprise Ruckus router evaluation.",
      "Completed all three Cisco Networking Academy CCNA curriculum courses (ITN, SRWE, ENSA).",
      "Connected hands-on network infrastructure operations with lab teaching quality and automation tooling.",
    ],
    reflection:
      "The lab helped me see learning as a system: materials, assistants, students, tools, and timing all need to connect.",
    values: ["Structure", "Usefulness", "Stability"],
    image: media.apieCamp,
  },
  {
    slug: "teaching-assistant",
    title: "Laboratory Teaching Assistant",
    organization: "Faculty of Computer Science, Universitas Brawijaya",
    period: "Sep 2025 - Present",
    category: "Teaching",
    summary:
      "Supported five practical course assignments across Programming Fundamentals, Operating Systems, Computer Networks, and Algorithms & Data Structures.",
    responsibilities: [
      "Guided students through Java fundamentals, OOP, data structures, operating systems, and computer networking labs.",
      "Designed programming exercises and supported assessments using Moodle Virtual Programming Lab (VPL) and Safe Exam Browser.",
      "Helped students debug, understand root causes, and practice structured engineering habits.",
    ],
    impact: ["Improved communication and teaching clarity.", "Turned technical knowledge into accessible explanations."],
    reflection:
      "Teaching pushed me to simplify complexity and make technical knowledge easier to use.",
    values: ["Empathy", "Structure", "Usefulness"],
    image: media.assistant,
  },
  {
    slug: "tanoto-scholar",
    title: "Tanoto Scholar & TSA UB Staff",
    organization: "Tanoto Foundation / Tanoto Scholar Association UB",
    period: "2025 - Present",
    category: "Scholarship",
    summary:
      "TELADAN Leadership Scholar and active TSA UB staff across Creative Media and People Development, selected among the top five portfolios for GEP BEACON Singapore 2026.",
    responsibilities: [
      "Serve as Creative Media Division Staff (Present), producing Instagram visuals aligned with the TSA UB design system.",
      "Served in People Development Division and as Logistics Division Coordinator for TSA UB Upgrading and AKSIS #1.",
      "Completed TELADAN Lead Self and Lead Others leadership learning tracks.",
    ],
    impact: ["Clarified identity, values, and mission.", "Connected personal growth with social contribution."],
    reflection:
      "TELADAN helped me realize that leadership starts from understanding the system within myself.",
    values: ["Stability", "Empathy", "Usefulness"],
    image: media.tanoto,
  },
  {
    slug: "speaker-mentor",
    title: "Speaker & Mentor",
    organization: "Student communities and scholarship spaces",
    period: "2025 - Present",
    category: "Community",
    summary:
      "Shared knowledge and learning experiences in scholarship, technology, and student development spaces.",
    responsibilities: [
      "Organized thoughts into clearer explanations.",
      "Helped others understand topics from a more practical angle.",
      "Communicated with empathy depending on audience needs.",
    ],
    impact: ["Strengthened social intelligence and communication.", "Made knowledge more accessible for others."],
    reflection:
      "Speaking matters most when it helps someone understand something better.",
    values: ["Social Intelligence", "Empathy", "Usefulness"],
    image: media.speakerTeladan,
  },
  {
    slug: "bcc-competitive-programming",
    title: "Competitive Programming & Creative Media Staff",
    organization: "Basic Computing Community FILKOM UB",
    period: "Feb 2025 - Jan 2026",
    category: "Community",
    summary:
      "Contributed to algorithmic problem solving in Competitive Programming and managed Media Partner Affairs in the Creative Media Division.",
    responsibilities: [
      "Practiced and shared graph algorithms, greedy strategies, and binary search in the Competitive Programming Department.",
      "Managed Media Partner Affairs within the Creative Media Division for community events and collaborations.",
    ],
    impact: ["Strengthened algorithmic foundations.", "Built consistency in technical learning."],
    reflection:
      "Competitive programming trained me to break unclear problems into smaller logical steps.",
    values: ["Structure", "Perseverance"],
    image: media.bccOprec2025,
    images: [media.bccOprec2025, media.bccLogo],
  },
  {
    slug: "sman-sampit-tutor",
    title: "Informatics Olympiad Tutor",
    organization: "SMA Negeri 1 Sampit",
    period: "Jan 2025 - Feb 2025",
    category: "Teaching",
    summary:
      "Delivered eight C++ and algorithmic problem-solving sessions to seven high school students preparing for district-level OSN Informatics.",
    responsibilities: [
      "Delivered eight structured C++ sessions covering I/O, conditionals, loops, arrays, functions, and recursion.",
      "Conducted mock simulations and assisted in selecting school olympiad representatives.",
    ],
    impact: ["Practiced teaching from fundamentals.", "Connected old competition experience with service to others."],
    reflection:
      "Mentoring reminded me that learning becomes more meaningful when it can be passed forward.",
    values: ["Usefulness", "Empathy"],
    image: media.highSchoolWinner,
  },
  {
    slug: "lectura-edu-partnership",
    title: "Project Support of Business Partnership",
    organization: "Lectura Edu",
    period: "Feb 2026 - Apr 2026",
    category: "Community",
    summary:
      "Supported business partnership outreach, coordination, and project execution for an education initiative in Malang.",
    responsibilities: [
      "Supported partnership communications, partner coordination, and operational follow-ups.",
      "Collaborated across teams in a hybrid setup to keep partnership deliverables organized.",
    ],
    impact: [
      "Expanded practical experience beyond engineering into stakeholder communication and partnership operations.",
    ],
    reflection:
      "Supporting business partnerships showed me how clear communication and follow-through bridge technical ideas with real organizations.",
    values: ["Social Intelligence", "Structure", "Usefulness"],
  },
];

export const featuredExperiences = experiences.slice(0, 6);

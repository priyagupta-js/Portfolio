// Site-wide content: identity, links, navigation, files.
// Edit text here, not inside the components.
import { asset } from "@/lib/asset";

export const SITE = {
  name: "Priya Gupta",
  initials: "PG",
  title: "Priya Gupta — Full-Stack AI Engineer",
  description:
    "Priya Gupta turns problems into shipped products: full-stack web apps, AI agents and automation. Open to full-stack AI roles and freelance projects.",
  email: "gupta.priya2k30@gmail.com",
  github: "https://github.com/priyagupta-js",
  linkedin: "https://www.linkedin.com/in/priyagupta-js/",
  // Demo files in public/assets/. Replace the files, keep the names.
  resumeUrl: asset("/assets/resume/Priya_Gupta_Resume.pdf"),
  photoUrl: asset("/assets/images/priya-gupta.png"),
};

// Header and mobile drawer links (section ids on the page).
export const NAV_LINKS = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  // { href: "#blog", label: "Blog" },  // Phase 2 of the product: uncomment with the Blog section
  { href: "#contact", label: "Contact" },
];

// Site-wide content (identity, links, navigation, footer) from content.json.
// Edit the text in content.json, not here.
import content from "./content.json";
import { asset } from "@/lib/asset";

const { resumeFile, photoFile, ...site } = content.site;

export const SITE = {
  ...site,
  // Files in public/assets/; asset() adds the /Portfolio base path.
  resumeUrl: asset(resumeFile),
  photoUrl: asset(photoFile),
};

// Header and mobile drawer: links (section ids on the page) and labels.
export const NAV = content.nav;
export const NAV_LINKS = content.nav.links;

export const FOOTER = content.footer;
export const BLOG = content.blog;

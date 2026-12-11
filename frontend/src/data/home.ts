/**
 * Non-translatable landing-page data (Figma "Home · Desktop 1440", node 4:647).
 * All copy lives in src/i18n/dictionaries/*; arrays here line up by index with
 * the matching dictionary arrays (e.g. services[i] ↔ dict.services.items[i]).
 */
import { CONTACT_EMAIL, FASTWORK_URL } from "@/lib/site";

export const navHrefs = ["#services", "#work", "#process", "#faq", "#fastwork"] as const;

export const heroShowcase = ["indigo", "lime", "ink", "coral", "mint", "indigo", "ink"] as const;

export const clientLogos = ["Northwind", "Fleetly", "Kinfolk", "Siam Pay", "Datawave", "Orbit Labs"];

export type ServiceKind = "web-app" | "business-system" | "mobile";
export const serviceKinds: ServiceKind[] = ["web-app", "business-system", "mobile"];

export const fastworkPackages = [
  { priceFrom: 4000, featured: true },
  { priceFrom: 4500, featured: false },
  { priceFrom: 1500, featured: false },
];

export type Accent = "indigo" | "coral" | "mint" | "lime";
export const projectAccents: Accent[] = ["indigo", "coral", "mint", "lime"];

export const testimonialAuthor = "Nattaya K.";

export const contactLinks = {
  email: { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  phone: { label: "+66 2 000 0000", href: "tel:+6620000000" },
  map: "https://maps.google.com/?q=Bangkok",
  fastwork: { label: "Fastwork · @webdevelopments", href: FASTWORK_URL },
};

export const socialLinks = [
  { label: "LinkedIn", href: "https://www.linkedin.com" },
  { label: "Dribbble", href: "https://dribbble.com" },
  { label: "GitHub", href: "https://github.com" },
];

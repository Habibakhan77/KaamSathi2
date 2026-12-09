/**
 * Photo for each service category (files in /public/services/), used by the
 * homepage cards and the /services/[slug] pages. Keys are category ids.
 */
export interface ServiceImage {
  src: string;
  alt: string;
}

export const SERVICE_IMAGES: Record<string, ServiceImage> = {
  electrician: { src: "/services/electrician.webp", alt: "Electrician in a hard hat testing a wall-mounted electrical meter" },
  nanny: { src: "/services/nanny.png", alt: "Caregiver reading a picture book with a smiling young girl at home" },
  plumber: { src: "/services/plumber.webp", alt: "Plumber fixing pipe fittings under a sink" },
  "ac-technician": { src: "/services/ac-technician.webp", alt: "AC technician servicing an outdoor air-conditioning unit with a gas gauge" },
  carpenter: { src: "/services/carpenter.webp", alt: "Carpenter sanding a wooden panel with an orbital sander" },
  solar: { src: "/services/solar.webp", alt: "Installer fitting a solar panel on a residential roof" },
  painter: { src: "/services/painter.webp", alt: "Painter rolling yellow paint onto an interior wall" },
  appliance: { src: "/services/appliance-repair.png", alt: "Technician repairing a front-load washing machine with a screwdriver" },
};

/** Fallback for a category added later without its own photo. */
export const DEFAULT_SERVICE_IMAGE: ServiceImage = {
  src: "/services/electrician.webp",
  alt: "KaamSaathi verified professional at work",
};

export function serviceImage(categoryId: string): ServiceImage {
  return SERVICE_IMAGES[categoryId] ?? DEFAULT_SERVICE_IMAGE;
}

/** Link to a service's detail page. */
export function serviceHref(categoryId: string): string {
  return `/services/${encodeURIComponent(categoryId)}`;
}

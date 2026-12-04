// Structured data (schema.org / JSON-LD) builders.
//
// Domain: myntmore.com (no www) 307-redirects to www.myntmore.com, which is
// where the site actually resolves (confirmed via curl). This schema and
// every canonical/metadataBase/openGraph URL across the site now consistently
// point at the www host to match.
export const SITE_URL = "https://www.myntmore.com";

export interface OrganizationSchema {
  "@context": "https://schema.org";
  "@type": "Organization";
  name: string;
  url: string;
  logo: string;
  description: string;
  email: string;
  telephone: string;
  founder: { "@type": "Person"; name: string; sameAs: string[] };
  address: {
    "@type": "PostalAddress";
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  sameAs: string[];
}

export const organizationSchema: OrganizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Myntmore",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description:
    "Myntmore is Mumbai's leading AI-powered B2B outbound agency. We build and run cold email, LinkedIn outreach, and ABM systems that book qualified meetings. 12K+ meetings booked. $120M+ pipeline generated.",
  email: "growth@myntmore.com",
  telephone: "+91-81693-18951",
  founder: {
    "@type": "Person",
    name: "Tejas Jhaveri",
    sameAs: ["https://linkedin.com/in/tejasjhaveri", "https://youtube.com/@TJtheLeadGenExpert"],
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "WeWork Enam Sambhav, C - 20, G Block Rd, G Block BKC, Bandra Kurla Complex, Bandra East",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400051",
    addressCountry: "IN",
  },
  sameAs: [
    "https://linkedin.com/company/myntmore",
    "https://instagram.com/myntmore",
    "https://youtube.com/@TJtheLeadGenExpert",
  ],
};

// Stable @ids so every page can point at the one Organization / WebSite / founder instead of
// redefining them. The graph below is rendered once, in app/layout.tsx, on every page.
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_ID = `${SITE_URL}/#logo`;
export const FOUNDER_ID = `${SITE_URL}/about-us#tejas-jhaveri`;

// Site-wide Organization + WebSite graph. The Organization is also typed ProfessionalService (the
// office is a real BKC, Mumbai address), and deliberately has no geo coordinates or SearchAction:
// neither is a verified fact / working feature on this site.
export const siteGraphSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": ORGANIZATION_ID,
      name: organizationSchema.name,
      url: `${SITE_URL}/`,
      logo: { "@type": "ImageObject", "@id": LOGO_ID, url: organizationSchema.logo, width: 2058, height: 1336 },
      image: { "@id": LOGO_ID },
      description: organizationSchema.description,
      email: organizationSchema.email,
      telephone: organizationSchema.telephone,
      founder: { "@id": FOUNDER_ID },
      address: organizationSchema.address,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: organizationSchema.email,
        telephone: organizationSchema.telephone,
      },
      sameAs: organizationSchema.sameAs,
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "Myntmore",
      url: `${SITE_URL}/`,
      publisher: { "@id": ORGANIZATION_ID },
    },
  ],
};

// ProfessionalService (a LocalBusiness subtype, more specific and accurate
// for an agency than generic LocalBusiness) for local-pack / "near me" and
// city-qualified search relevance. Includes the telephone number shown on
// /contact-us and in the footer, and deliberately omits geo coordinates:
// there's no verified lat/long for the office -- inventing it would be
// structured data that doesn't match a real, checkable fact. openingHours
// reflects the office hours actually stated on the careers pages (10:00-
// 19:00 is the range common to multiple role listings), not a guess.
export function buildLocalBusinessSchema(url: string = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Myntmore",
    url,
    image: `${SITE_URL}/logo.png`,
    description: organizationSchema.description,
    telephone: organizationSchema.telephone,
    address: organizationSchema.address,
    areaServed: [
      "Mumbai", "Delhi", "Ahmedabad", "Pune", "Chennai", "Bengaluru", "Kolkata", "Hyderabad",
      "India", "United Arab Emirates", "United States", "United Kingdom", "Singapore", "France",
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "10:00",
      closes: "19:00",
    },
    sameAs: organizationSchema.sameAs,
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildFaqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export interface ServiceSchemaInput {
  name: string;
  description: string;
  serviceType: string;
  url: string;
  areaServed?: string;
}

export function buildServiceSchema({ name, description, serviceType, url, areaServed = "Worldwide" }: ServiceSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    serviceType,
    url,
    areaServed,
    provider: {
      "@type": "Organization",
      name: "Myntmore",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
  };
}

// City pages (/b2b-lead-generation-<city>): a Service offered in that city, provided by the one Organization.
// Not a LocalBusiness: the only office is in Mumbai, and a city page is "serving" a city, never an office in it,
// so it must not carry the Mumbai street address, phone or opening hours as if they were local.
export function buildCityServiceSchema({ name, description, url, city, country = "India" }: { name: string; description: string; url: string; city: string; country?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    serviceType: "B2B lead generation",
    url,
    areaServed: { "@type": "City", name: city, containedInPlace: { "@type": "Country", name: country } },
    provider: {
      "@type": "Organization",
      name: "Myntmore",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
  };
}

export interface WebApplicationSchemaInput {
  name: string;
  description: string;
  url: string;
}

// For the 9 free /tools/* pages. All are genuinely free (no paywall, no
// account, no trial-then-paywall) and web-based, so `offers.price: "0"` and
// `operatingSystem` are both statements of fact, not marketing claims.
export function buildWebApplicationSchema({ name, description, url }: WebApplicationSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (web-based)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    provider: {
      "@type": "Organization",
      name: "Myntmore",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
  };
}

export interface DefinedTermInput {
  name: string;
  description: string;
  url: string;
  inDefinedTermSet?: string;
  alternateName?: string[];
}

// For single-definition glossary pages. `inDefinedTermSet` points back at the
// glossary hub that groups these terms, per schema.org convention.
export function buildDefinedTermSchema({ name, description, url, inDefinedTermSet, alternateName }: DefinedTermInput) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name,
    description,
    url,
    ...(inDefinedTermSet ? { inDefinedTermSet } : {}),
    ...(alternateName?.length ? { alternateName } : {}),
  };
}

export interface BreadcrumbEntry {
  name: string;
  url: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Single sitewide declaration -- render this on the homepage only, not on
// every page. Deliberately has no SearchAction: the site has no working
// search-results endpoint (only a static /sitemap page), and Google's
// Sitelinks Search Box requires that action to actually be functional --
// declaring one that doesn't work would be worse than omitting it.
export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Myntmore",
    url: SITE_URL,
  };
}

export interface HowToStepInput {
  name: string;
  text: string;
  /** Anchor of the step on the page (e.g. "#step-1"), when the page has one. */
  url?: string;
}

export function buildHowToSchema(name: string, steps: HowToStepInput[], extra: { description?: string; totalTime?: string } = {}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    ...(extra.description ? { description: extra.description } : {}),
    ...(extra.totalTime ? { totalTime: extra.totalTime } : {}),
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
      ...(s.url ? { url: s.url } : {}),
    })),
  };
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  url: string;
  // Optional: leave it out when the first publication date is not known (Google treats it as recommended).
  datePublished?: string;
  dateModified: string;
  image?: string;
}

// author is deliberately the Organization, not a named Person: none of the
// blog posts display a visible author byline on the page, and structured
// data should reflect what a reader actually sees, not attribute content
// to an individual the page itself doesn't credit.
export function buildArticleSchema({ headline, description, url, datePublished, dateModified, image }: ArticleSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url,
    datePublished,
    dateModified,
    image: image ?? `${SITE_URL}/logo.png`,
    author: { "@type": "Organization", name: "Myntmore", url: SITE_URL, logo: `${SITE_URL}/logo.png` },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "article p:first-of-type", ".speakable-summary"],
    },
  };
}

export interface EventSchemaInput {
  name: string;
  description: string;
  url: string;
  startDate: string; // ISO 8601 date or date-time; date-only until a start time is confirmed
  endDate?: string;
  image?: string;
}

// Models every event as a free, online webinar Myntmore hosts itself
// (eventAttendanceMode/location) -- that's what every event run through this
// page has been so far; revisit if an in-person event is ever added.
export function buildEventSchema({ name, description, url, startDate, endDate, image }: EventSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name,
    description,
    url,
    startDate,
    ...(endDate ? { endDate } : {}),
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "VirtualLocation",
      url,
    },
    image: image ?? `${SITE_URL}/og-image.png`,
    organizer: {
      "@type": "Organization",
      name: "Myntmore",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
  };
}

export type JobEmploymentType = "FULL_TIME" | "PART_TIME" | "INTERN" | "CONTRACTOR" | "TEMPORARY";

export interface JobPostingInput {
  title: string;
  description: string;
  url: string;
  datePosted: string;
  validThrough: string;
  // A list for roles that are two things at once: a full-time internship is
  // ["FULL_TIME", "INTERN"], which Google for Jobs accepts as an array.
  employmentType: JobEmploymentType | JobEmploymentType[];
  baseSalary?: { minValue: number; maxValue: number; unitText: "YEAR" | "MONTH"; currency?: string };
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  /** Fully remote role open to applicants in India: sets jobLocationType TELECOMMUTE instead of the office address. */
  remote?: boolean;
}

// jobLocationType/applicantLocationRequirements aren't set here: every open
// role's own page lists a physical BKC, Mumbai location (not fully
// remote), so this models an on-site/hybrid posting rather than claiming a
// remote arrangement the page doesn't actually describe.
export function buildJobPostingSchema({
  title,
  description,
  url,
  datePosted,
  validThrough,
  employmentType,
  baseSalary,
  streetAddress = "WeWork Enam Sambhav, C - 20, G Block Rd, G Block BKC, Bandra Kurla Complex, Bandra East",
  addressLocality = "Mumbai",
  addressRegion = "Maharashtra",
  postalCode = "400051",
  remote = false,
}: JobPostingInput) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title,
    description,
    url,
    datePosted,
    validThrough,
    employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: "Myntmore",
      sameAs: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
    ...(remote
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              streetAddress,
              addressLocality,
              addressRegion,
              postalCode,
              addressCountry: "IN",
            },
          },
        }),
    ...(baseSalary
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: baseSalary.currency ?? "INR",
            value: {
              "@type": "QuantitativeValue",
              minValue: baseSalary.minValue,
              maxValue: baseSalary.maxValue,
              unitText: baseSalary.unitText,
            },
          },
        }
      : {}),
  };
}

export interface CollectionPageInput {
  name: string;
  description: string;
  url: string;
  itemList?: { name: string; url: string; description?: string }[];
}

export function buildCollectionPageSchema({ name, description, url, itemList }: CollectionPageInput) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    ...(itemList && itemList.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: itemList.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              url: item.url,
              ...(item.description ? { description: item.description } : {}),
            })),
          },
        }
      : {}),
  };
}

export interface WebPageSchemaInput {
  name: string;
  description: string;
  url: string;
  breadcrumb?: BreadcrumbEntry[];
  speakable?: string[];
}

export function buildWebPageSchema({ name, description, url, breadcrumb, speakable }: WebPageSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url,
    publisher: {
      "@type": "Organization",
      name: "Myntmore",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
    ...(breadcrumb && breadcrumb.length > 0 ? { breadcrumb: buildBreadcrumbSchema(breadcrumb) } : {}),
    ...(speakable && speakable.length > 0
      ? {
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: speakable,
          },
        }
      : {}),
  };
}


// /contact-us: a ContactPage whose main entity is the one Organization (by @id), so the address,
// phone and email are stated once, in the site-wide graph.
export function buildContactPageSchema({ name, description, url }: { name: string; description: string; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    mainEntity: { "@id": ORGANIZATION_ID },
  };
}

export interface ServiceCatalogItem {
  name: string;
  url: string;
}

// /services: CollectionPage -> Service -> OfferCatalog listing every service page.
export function buildServicesCatalogSchema({
  pageName,
  url,
  serviceName,
  serviceType,
  areaServed,
  catalogName,
  items,
}: {
  pageName: string;
  url: string;
  serviceName: string;
  serviceType: string;
  areaServed: string[];
  catalogName: string;
  items: ServiceCatalogItem[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: pageName,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: serviceName,
        serviceType,
        url,
        provider: { "@id": ORGANIZATION_ID },
        areaServed,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: catalogName,
          itemListElement: items.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item.name, url: item.url },
          })),
        },
      },
    ],
  };
}

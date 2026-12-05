import fs from "node:fs";
import path from "node:path";
import { headers } from "next/headers";
import { WebsiteSettings, Faq, Service, Project, BlogPost } from "@/models";

const DEFAULT_PROD_URL = "https://csd-enterprise.vercel.app";

export const BRAND_OG_IMAGE = {
  url: "/images/og-csd-brand.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "CSD Enterprises | Vision of Connectivity — Industrial Automation & IT Infrastructure",
};

export function getSiteUrl(): string {
  const envSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const isLocalEnv =
    !envSite || envSite.includes("localhost") || envSite.includes("127.0.0.1");
  const isProdOrVercel =
    process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

  if (envSite && (!isProdOrVercel || !isLocalEnv)) {
    return envSite.replace(/\/$/, "");
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost) {
    return `https://${vercelHost.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  }

  if (isProdOrVercel) {
    return DEFAULT_PROD_URL;
  }

  return (envSite || "http://localhost:3000").replace(/\/$/, "");
}

export async function resolveRequestSiteUrl(): Promise<string> {
  try {
    const hdrs = await headers();
    const rawHost = hdrs.get("x-forwarded-host") || hdrs.get("host");
    if (rawHost) {
      const host = rawHost.split(",")[0].trim();
      const proto =
        hdrs.get("x-forwarded-proto")?.split(",")[0].trim() ||
        (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
      return `${proto}://${host}`.replace(/\/$/, "");
    }
  } catch {
    // Fallback outside request lifecycle (e.g. build-time evaluation)
  }
  return getSiteUrl();
}

export function resolveAbsoluteUrl(pathOrUrl?: string | null, baseOverride?: string): string {
  const base = (baseOverride || getSiteUrl()).replace(/\/$/, "");
  if (!pathOrUrl) return base;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${base}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

/**
 * Ensures social scrapers (WhatsApp has a ~300 KB image cap) always receive a
 * valid, lightweight (< 280 KB) absolute HTTPS Open Graph image with our logo banner fallback.
 */
export function resolveOgImages(
  candidatePath?: string | null,
  alt?: string,
  baseOverride?: string
) {
  const brandImage = {
    url: resolveAbsoluteUrl(BRAND_OG_IMAGE.url, baseOverride),
    width: BRAND_OG_IMAGE.width,
    height: BRAND_OG_IMAGE.height,
    type: BRAND_OG_IMAGE.type,
    alt: alt || BRAND_OG_IMAGE.alt,
  };

  if (!candidatePath) {
    return [brandImage];
  }

  if (candidatePath.startsWith("http://") || candidatePath.startsWith("https://")) {
    return [
      {
        url: candidatePath,
        width: 1200,
        height: 630,
        alt: alt || BRAND_OG_IMAGE.alt,
      },
      brandImage,
    ];
  }

  try {
    const normalized = candidatePath.startsWith("/") ? candidatePath.slice(1) : candidatePath;
    const localFile = path.join(process.cwd(), "public", normalized);
    if (fs.existsSync(localFile)) {
      const stats = fs.statSync(localFile);
      // WhatsApp drops preview images > 300 KB; prefer branded OG banner for heavy hero JPEGs
      if (stats.size > 0 && stats.size < 280 * 1024) {
        return [
          {
            url: resolveAbsoluteUrl(candidatePath, baseOverride),
            width: 1200,
            height: 630,
            alt: alt || BRAND_OG_IMAGE.alt,
          },
          brandImage,
        ];
      }
    }
  } catch {
    // Fallback cleanly to lightweight branded banner
  }

  return [brandImage];
}

export function buildOrganizationJsonLd(settings?: WebsiteSettings | null) {
  const base = getSiteUrl();
  const companyName = settings?.companyName || "CSD Enterprises";
  const phone = settings?.helpline || settings?.phone || "+91 8355976842";
  const email = settings?.email || "support@csdenterprises.in";
  const sameAs = [settings?.facebook, settings?.linkedin, settings?.twitter, settings?.instagram].filter(
    (url): url is string => Boolean(url && url.startsWith("http"))
  );

  return [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `${base}/#organization`,
      name: companyName,
      url: base,
      logo: resolveAbsoluteUrl("/icons/icon-512.png"),
      image: resolveAbsoluteUrl("/images/og-csd-brand.jpg"),
      description:
        "Turnkey industrial automation, PLC/SCADA system integration, explosion-proof CCTV surveillance, hydrometrology AWS, OFC networks, and offshore Satcom engineering across India.",
      foundingDate: "2019",
      telephone: phone,
      email,
      address: {
        "@type": "PostalAddress",
        streetAddress: settings?.address || "OM Plaza Commercial Complex, 60, 1st Floor, Nalasopara West",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        postalCode: "401203",
        addressCountry: "IN",
      },
      areaServed: {
        "@type": "Country",
        name: "India",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: phone,
        email,
        contactType: "customer service",
        availableLanguage: ["English", "Hindi", "Marathi"],
      },
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: base,
      name: companyName,
      publisher: { "@id": `${base}/#organization` },
      inLanguage: "en-IN",
    },
  ];
}

export function buildFaqJsonLd(faqs: Faq[] = []) {
  const validFaqs = faqs.filter((f) => f.isActive && f.question && f.answer);
  if (validFaqs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: validFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: resolveAbsoluteUrl(item.path),
    })),
  };
}

export function buildCollectionJsonLd({
  name,
  description,
  path: pagePath,
}: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: resolveAbsoluteUrl(pagePath),
    isPartOf: { "@id": `${getSiteUrl()}/#website` },
  };
}

export function buildServiceJsonLd(service: Service, settings?: WebsiteSettings | null) {
  const base = getSiteUrl();
  const slugUrl = resolveAbsoluteUrl(`/services/${service.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.seoDescription || service.shortDescription || service.description,
    serviceType: service.tagline || service.title,
    url: slugUrl,
    image: resolveAbsoluteUrl(service.image || "/images/og-csd-brand.jpg"),
    provider: {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: settings?.companyName || "CSD Enterprises",
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
  };
}

export function buildProjectJsonLd(project: Project, settings?: WebsiteSettings | null) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.shortDescription || project.description,
    url: resolveAbsoluteUrl(`/projects/${project.slug}`),
    image: resolveAbsoluteUrl(project.image || "/images/og-csd-brand.jpg"),
    creator: {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: settings?.companyName || "CSD Enterprises",
    },
    about: project.category,
    ...(project.location
      ? {
          locationCreated: {
            "@type": "Place",
            name: project.location,
          },
        }
      : {}),
  };
}

export function buildArticleJsonLd(post: BlogPost, settings?: WebsiteSettings | null) {
  const base = getSiteUrl();
  const companyName = settings?.companyName || "CSD Enterprises";
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: resolveAbsoluteUrl(`/blog/${post.slug}`),
    image: resolveAbsoluteUrl(post.coverImage || "/images/og-csd-brand.jpg"),
    articleSection: post.category,
    author: {
      "@type": "Person",
      name: post.author || companyName,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: companyName,
      logo: {
        "@type": "ImageObject",
        url: resolveAbsoluteUrl("/icons/icon-512.png"),
      },
    },
    datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
    dateModified: post.updatedAt
      ? new Date(post.updatedAt).toISOString()
      : post.publishedAt
      ? new Date(post.publishedAt).toISOString()
      : undefined,
    keywords: post.tags && post.tags.length > 0 ? post.tags.join(", ") : undefined,
  };
}

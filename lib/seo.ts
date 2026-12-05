import { WebsiteSettings, Faq, Service, Project, BlogPost } from "@/models";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://csdenterprises.in";
  return raw.replace(/\/$/, "");
}

export function resolveAbsoluteUrl(pathOrUrl?: string | null): string {
  const base = getSiteUrl();
  if (!pathOrUrl) return base;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${base}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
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
      image: resolveAbsoluteUrl("/images/automation-hero.jpg"),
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
  path,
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
    url: resolveAbsoluteUrl(path),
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
    image: resolveAbsoluteUrl(service.image || "/images/automation-hero.jpg"),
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
    image: resolveAbsoluteUrl(project.image || "/images/industrial-facility.jpg"),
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
    image: resolveAbsoluteUrl(post.coverImage || "/images/industrial-facility.jpg"),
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

import type { MetadataRoute } from "next";
import { getDatabase } from "@/lib/mongodb";
import { FULL_SERVICES_CATALOG } from "@/lib/services-catalog";
import { Service, Project, BlogPost } from "@/models";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://csdenterprises.in").replace(
    /\/$/,
    ""
  );
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const seenServiceSlugs = new Set<string>();
  const serviceEntries: MetadataRoute.Sitemap = [];
  const projectEntries: MetadataRoute.Sitemap = [];
  const blogEntries: MetadataRoute.Sitemap = [];

  try {
    const db = await getDatabase();
    const [dbServices, dbProjects, dbPosts] = await Promise.all([
      db
        .collection<Service>("services")
        .find({ isActive: true }, { projection: { slug: 1, updatedAt: 1 } })
        .toArray(),
      db
        .collection<Project>("projects")
        .find({ active: true }, { projection: { slug: 1, updatedAt: 1, createdAt: 1 } })
        .toArray(),
      db
        .collection<BlogPost>("blogPosts")
        .find({ isPublished: true }, { projection: { slug: 1, updatedAt: 1, publishedAt: 1 } })
        .toArray(),
    ]);

    for (const s of dbServices) {
      if (!s.slug || seenServiceSlugs.has(s.slug)) continue;
      seenServiceSlugs.add(s.slug);
      serviceEntries.push({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: s.updatedAt ? new Date(s.updatedAt) : now,
        changeFrequency: "monthly",
        priority: 0.85,
      });
    }

    for (const p of dbProjects) {
      if (!p.slug) continue;
      projectEntries.push({
        url: `${baseUrl}/projects/${p.slug}`,
        lastModified: p.updatedAt
          ? new Date(p.updatedAt)
          : p.createdAt
          ? new Date(p.createdAt)
          : now,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }

    for (const b of dbPosts) {
      if (!b.slug) continue;
      blogEntries.push({
        url: `${baseUrl}/blog/${b.slug}`,
        lastModified: b.updatedAt
          ? new Date(b.updatedAt)
          : b.publishedAt
          ? new Date(b.publishedAt)
          : now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  } catch (error) {
    console.error("Failed to fetch dynamic sitemap routes:", error);
  }

  // Ensure canonical catalog services are always present even before DB seeding
  for (const item of FULL_SERVICES_CATALOG) {
    if (!seenServiceSlugs.has(item.id)) {
      seenServiceSlugs.add(item.id);
      serviceEntries.push({
        url: `${baseUrl}/services/${item.id}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.85,
      });
    }
  }

  return [...staticEntries, ...serviceEntries, ...projectEntries, ...blogEntries];
}

import { getDatabase } from "./mongodb";
import { WebsiteSettings, NavigationItem, Service, Project, BlogPost } from "@/models";
import { FULL_SERVICES_CATALOG } from "./services-catalog";

/**
 * Universal JSON serializer to safely pass MongoDB objects (with ObjectId, Date, etc.)
 * from Server Components to Client Components.
 */
export function serializeDoc<T>(doc: T): T {
  if (!doc) return doc;
  return JSON.parse(JSON.stringify(doc));
}

export function serializeDocs<T>(docs: T[]): T[] {
  if (!docs || !Array.isArray(docs)) return [];
  return JSON.parse(JSON.stringify(docs));
}

/**
 * Fetch website global settings + navigation + active services for shared chrome.
 */
export async function getSiteChrome() {
  try {
    const db = await getDatabase();
    const [settings, navigation, services] = await Promise.all([
      db.collection<WebsiteSettings>("websiteSettings").findOne({}),
      db.collection<NavigationItem>("navigation").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Service>("services").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
    ]);
    return {
      settings: serializeDoc(settings),
      navigation: serializeDocs(navigation),
      services: serializeDocs(services),
    };
  } catch (error) {
    console.error("Failed to fetch site chrome:", error);
    return { settings: null, navigation: [], services: [] };
  }
}

/**
 * Fetch website global settings with fallback.
 */
export async function getWebsiteSettings(): Promise<WebsiteSettings | null> {
  try {
    const db = await getDatabase();
    const settings = await db.collection<WebsiteSettings>("websiteSettings").findOne({});
    return serializeDoc(settings);
  } catch (error) {
    console.error("Failed to fetch website settings:", error);
    return null;
  }
}

function catalogFallbackService(slug: string, idx: number): Service | null {
  const matchIdx = FULL_SERVICES_CATALOG.findIndex((c) => c.id === slug);
  if (matchIdx === -1) return null;
  const c = FULL_SERVICES_CATALOG[matchIdx];
  return {
    title: c.title,
    slug: c.id,
    number: String(matchIdx + 1).padStart(2, "0"),
    tagline: c.subtitle,
    shortDescription: c.description,
    description: c.description,
    icon: c.iconName,
    image: c.image,
    targetIndustries: c.applications,
    capabilities: c.keyFeatures,
    featured: true,
    sortOrder: idx >= 0 ? idx : matchIdx,
    isActive: true,
  };
}

/**
 * Fetch all active services (merged with catalog fallback if needed).
 */
export async function getAllServices(): Promise<{
  services: Service[];
  settings: WebsiteSettings | null;
  navigation: NavigationItem[];
}> {
  const { settings, navigation, services } = await getSiteChrome();
  if (services.length > 0) {
    return { services, settings, navigation };
  }
  const fallbackList = FULL_SERVICES_CATALOG.map((c, idx) => catalogFallbackService(c.id, idx)!);
  return { services: fallbackList, settings, navigation };
}

/**
 * Fetch a single service by its slug along with website settings, nav, and related services.
 */
export async function getServiceDetails(slug: string) {
  try {
    const db = await getDatabase();
    const [dbService, settings, navigation, allServices] = await Promise.all([
      db.collection<Service>("services").findOne({ slug, isActive: true }),
      db.collection<WebsiteSettings>("websiteSettings").findOne({}),
      db.collection<NavigationItem>("navigation").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Service>("services").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
    ]);

    const service = dbService ? serializeDoc(dbService) : catalogFallbackService(slug, -1);

    const serializedAll = serializeDocs(allServices);
    const relatedServices =
      serializedAll.length > 1
        ? serializedAll.filter((s) => s.slug !== slug)
        : FULL_SERVICES_CATALOG.filter((c) => c.id !== slug)
            .slice(0, 3)
            .map((c, idx) => catalogFallbackService(c.id, idx)!);

    return {
      service,
      settings: serializeDoc(settings),
      navigation: serializeDocs(navigation),
      allServices: serializedAll,
      relatedServices,
    };
  } catch (error) {
    console.error(`Failed to fetch service details for '${slug}':`, error);
    const fallback = catalogFallbackService(slug, -1);
    return {
      service: fallback,
      settings: null,
      navigation: [],
      allServices: [],
      relatedServices: FULL_SERVICES_CATALOG.filter((c) => c.id !== slug)
        .slice(0, 3)
        .map((c, idx) => catalogFallbackService(c.id, idx)!),
    };
  }
}

/**
 * Fetch all active projects for directory view.
 */
export async function getAllProjects(): Promise<{
  projects: Project[];
  settings: WebsiteSettings | null;
  navigation: NavigationItem[];
  services: Service[];
}> {
  try {
    const db = await getDatabase();
    const [projects, settings, navigation, services] = await Promise.all([
      db.collection<Project>("projects").find({ active: true }).sort({ sortOrder: 1, createdAt: -1 }).toArray(),
      db.collection<WebsiteSettings>("websiteSettings").findOne({}),
      db.collection<NavigationItem>("navigation").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Service>("services").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
    ]);
    return {
      projects: serializeDocs(projects),
      settings: serializeDoc(settings),
      navigation: serializeDocs(navigation),
      services: serializeDocs(services),
    };
  } catch (error) {
    console.error("Failed to fetch all projects:", error);
    return { projects: [], settings: null, navigation: [], services: [] };
  }
}

/**
 * Fetch a single project by its slug along with website settings and related projects.
 */
export async function getProjectDetails(slug: string) {
  try {
    const db = await getDatabase();
    const [project, settings, navigation, services, allProjects] = await Promise.all([
      db.collection<Project>("projects").findOne({ slug, active: true }),
      db.collection<WebsiteSettings>("websiteSettings").findOne({}),
      db.collection<NavigationItem>("navigation").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Service>("services").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Project>("projects").find({ active: true }).sort({ sortOrder: 1, createdAt: -1 }).toArray(),
    ]);

    return {
      project: serializeDoc(project),
      settings: serializeDoc(settings),
      navigation: serializeDocs(navigation),
      services: serializeDocs(services),
      relatedProjects: serializeDocs(allProjects.filter((p) => p.slug !== slug)),
    };
  } catch (error) {
    console.error(`Failed to fetch project details for '${slug}':`, error);
    return { project: null, settings: null, navigation: [], services: [], relatedProjects: [] };
  }
}

/**
 * Fetch all published blog posts for directory view.
 */
export async function getAllBlogPosts(): Promise<{
  posts: BlogPost[];
  settings: WebsiteSettings | null;
  navigation: NavigationItem[];
  services: Service[];
}> {
  try {
    const db = await getDatabase();
    const [posts, settings, navigation, services] = await Promise.all([
      db.collection<BlogPost>("blogPosts").find({ isPublished: true }).sort({ publishedAt: -1 }).toArray(),
      db.collection<WebsiteSettings>("websiteSettings").findOne({}),
      db.collection<NavigationItem>("navigation").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Service>("services").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
    ]);
    return {
      posts: serializeDocs(posts),
      settings: serializeDoc(settings),
      navigation: serializeDocs(navigation),
      services: serializeDocs(services),
    };
  } catch (error) {
    console.error("Failed to fetch all blog posts:", error);
    return { posts: [], settings: null, navigation: [], services: [] };
  }
}

/**
 * Fetch a single blog post by its slug along with website settings and recent posts.
 */
export async function getBlogPostDetails(slug: string) {
  try {
    const db = await getDatabase();
    const [post, settings, navigation, services, recentPosts] = await Promise.all([
      db.collection<BlogPost>("blogPosts").findOne({ slug, isPublished: true }),
      db.collection<WebsiteSettings>("websiteSettings").findOne({}),
      db.collection<NavigationItem>("navigation").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<Service>("services").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<BlogPost>("blogPosts")
        .find({ isPublished: true, slug: { $ne: slug } })
        .sort({ publishedAt: -1 })
        .limit(3)
        .toArray(),
    ]);

    return {
      post: serializeDoc(post),
      settings: serializeDoc(settings),
      navigation: serializeDocs(navigation),
      services: serializeDocs(services),
      recentPosts: serializeDocs(recentPosts),
    };
  } catch (error) {
    console.error(`Failed to fetch blog post details for '${slug}':`, error);
    return { post: null, settings: null, navigation: [], services: [], recentPosts: [] };
  }
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Before launch the X-Robots-Tag header (next.config.ts) keeps every page out of search; crawling stays allowed so it is seen.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}

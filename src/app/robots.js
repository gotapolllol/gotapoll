//app/robots.js

import config from "@/config/config";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${config.APP_URL}/sitemap.xml`,
  };
}

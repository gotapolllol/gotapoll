//app/sitemap.js

import config from "@/config/config";
import { getActivePolls } from "@/services/poll.service";

export const revalidate = 3600;
export const dynamic = "force-dynamic";
const BASE_URL = config.APP_URL;

export default async function sitemap() {
  try {
    const response = await getActivePolls(1, 10000);

    const categories = response?.category || [];

    // Static pages
    const staticPages = [
      {
        url: BASE_URL,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1,
      },
      {
        url: `${BASE_URL}/polls`,
        lastModified: new Date(),
        changeFrequency: "hourly",
        priority: 0.9,
      },
    ];

    // Category pages
    const categoryPages = categories.map((category) => ({
      url: `${BASE_URL}/polls/category/${encodeURIComponent(category._id)}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    }));

    // Poll detail pages from all categories
    const pollPages = categories.flatMap((category) =>
      (category.polls || []).map((poll) => ({
        url: `${BASE_URL}/polls/${encodeURIComponent(poll._id)}`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.7,
      }))
    );

    return [
      ...staticPages,
      ...categoryPages,
      ...pollPages,
    ];

  } catch (error) {
    console.error("Sitemap generation error:", error);

    return [
      {
        url: BASE_URL,
        lastModified: new Date(),
        priority: 1,
      },
      {
        url: `${BASE_URL}/polls`,
        lastModified: new Date(),
        priority: 0.9,
      },
    ];
  }
}

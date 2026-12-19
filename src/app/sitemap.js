//app/sitemap.js

import config from "@/config/config";

export const revalidate = 3600;
export const dynamic = "force-dynamic";
const BASE_URL = config.APP_URL;

export default async function sitemap() {
  try {
    const response = await fetch(`${BASE_URL}/api/seokeywords/polls-active`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();

    // console.log("FULL API RESPONSE:", JSON.stringify(result, null, 2));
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
    // Support different API response structures
    const categories = Array.isArray(result?.category)
      ? result.category
      : Array.isArray(result?.data?.category)
        ? result.data.category
        : Array.isArray(result?.data)
          ? result.data
          : [];

    // console.log("IS ARRAY:", Array.isArray(categories));
    // console.log("CATEGORY COUNT:", categories.length);

    // Category pages
    const categoryPages = categories.map((category) => ({
      url: `${BASE_URL}/polls/category/${encodeURIComponent(category._id)}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    }));

    // Poll detail pages
    const pollPages = categories.flatMap((category) =>
      (Array.isArray(category.polls) ? category.polls : []).map((poll) => ({
        url: `${BASE_URL}/polls/${encodeURIComponent(poll._id)}`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.7,
      })),
    );

    return [...staticPages, ...categoryPages, ...pollPages];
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

//src/app/polls/page.js

import PollList from "@/pages/public/PollList";
import config from "@/config/config";
import { getCategoriesWisePollsServer } from "@/api/server-poll.api";

export const dynamic = "force-dynamic";

async function fetchCategoriesPolls() {
  try {
    return await getCategoriesWisePollsServer();
  } catch (error) {
    console.error("Polls page SEO fetch error:", error);
    return [];
  }
}

export async function generateMetadata() {
  const categoriesData = await fetchCategoriesPolls();

  // Extract category names
  const categories = categoriesData?.category
    .map((category) => category.name)
    .filter(Boolean);

  // Extract all poll titles
  const pollTitles = categoriesData?.category
    .flatMap((category) => category.polls || [])
    .map((poll) => poll.title)
    .filter(Boolean);

  const totalPolls = pollTitles.length;

  const categoryText = categories.slice(0, 4).join(", ");

  // SEO Title
  const title = "Trending Public Polls & Online Voting | Gotapoll";

  // SEO Description
  const description = totalPolls
    ? `Explore ${totalPolls}+ trending public polls on Gotapoll. Vote online, share your opinions and discover what people think about ${categoryText || "popular topics"}.`
    : "Explore trending public polls on Gotapoll. Vote online, share your opinions and discover what people think about popular topics.";

  const seoDescription = description.slice(0, 160).trim();

  // Canonical URL
  const canonical = `${config.APP_URL.replace(/\/$/, "")}/polls`;

  // Dynamic category keywords
  const categoryKeywords = categories.map(
    (category) => `${category.toLowerCase()} polls`
  );

  return {
    title,
    description: seoDescription,

    keywords: [
      "Gotapoll",
      "trending polls",
      "online polls",
      "public polls",
      "free online polls",
      "popular polls",
      "vote online",
      "online voting platform",
      "public voting website",
      "free polling website",
      "free online voting system",
      "public opinion polls",
      "community polls",
      "latest polls",
      "live polls",
      "online poll website",
      "people's opinion",
      "share your opinion",
      ...categoryKeywords,
    ],

    alternates: {
      canonical,
    },

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      title,
      description: seoDescription,
      url: canonical,
      siteName: "Gotapoll",
      type: "website",
      locale: "en_US",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description: seoDescription,
    },
  };
}

export default function PollsPage() {
  return (
    <main>
      <PollList compact={false} />
    </main>
  );
}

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

  // Extract categories
  const categories = (categoriesData || [])
    .filter((category) => category?.name);

  const categoryNames = [
    ...new Set(categories.map((category) => category.name)),
  ];

  const categoryText = categoryNames.join(", ");

  // Extract all polls
  const allPolls = categories.flatMap(
    (category) => category.polls || []
  );

  // Total polls
  const totalPolls = allPolls.length;

  // Extract all SEO keywords
  const pollKeywords = allPolls.flatMap(
    (poll) => poll.seoKeywords || []
  );

  // Remove duplicate keywords
  const uniquePollKeywords = [
    ...new Set(
      pollKeywords
        .filter(Boolean)
        .map((keyword) => keyword.trim())
        .filter(Boolean)
    ),
  ];

  // Category keywords
  const categoryKeywords = categoryNames.map(
    (category) => `${category.toLowerCase()} polls`
  );

  // SEO Title
const title = categoryNames.length
  ? `Trending ${categoryText} Polls & Online Voting | Gotapoll`
  : "Trending Public Polls & Online Voting | Gotapoll";

  // SEO Description
  const description =
    `Explore ${totalPolls} trending public polls on Gotapoll. Vote online, share your opinions and discover what people think about entertainment, technology, politics and more.`;

  const seoDescription = description.slice(0, 160).trim();

  // Canonical URL
  const canonical =
    `${config.APP_URL.replace(/\/$/, "")}/polls`;

  // Main SEO keywords
  const mainKeywords = [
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
    "trending public polls",
    "online opinion polls",
    "vote on trending topics",
    "daily polls",
    "current public opinion",
  ];

  // Combine all keywords
  const keywords = [
    ...new Set([
      ...mainKeywords,
      ...categoryKeywords,
      ...uniquePollKeywords,
    ]),
  ];

  return {
    title,
    description: seoDescription,
    keywords,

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
